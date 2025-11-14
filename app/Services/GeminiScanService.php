<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\UploadedFile;

class GeminiScanService
{
    protected $apiKey;
    protected $apiUrl;

    public function __construct()
    {
        $this->apiKey = config('services.gemini.api_key');
        $this->apiUrl = config('services.gemini.api_url');
        
        if (empty($this->apiKey)) {
            throw new \Exception('Gemini API Key is not configured');
        }
    }

    public function scanReceipt(UploadedFile $image): array
    {
        try {
            $imageData = base64_encode(file_get_contents($image->getRealPath()));
            $mimeType = $image->getMimeType();
            $prompt = $this->createPrompt();

            Log::info('Gemini: Scanning receipt...');

            $response = Http::timeout(60)
                ->post($this->apiUrl . '?key=' . $this->apiKey, [
                    'contents' => [
                        [
                            'parts' => [
                                ['text' => $prompt],
                                [
                                    'inline_data' => [
                                        'mime_type' => $mimeType,
                                        'data' => $imageData
                                    ]
                                ]
                            ]
                        ]
                    ],
                    'generationConfig' => [
                        'temperature' => 0.1,
                        'topK' => 32,
                        'topP' => 1,
                        'maxOutputTokens' => 4096,
                    ]
                ]);

            if (!$response->successful()) {
                Log::error('Gemini API Error', [
                    'status' => $response->status(),
                    'body' => $response->body()
                ]);
                throw new \Exception('Gemini API failed: ' . $response->body());
            }

            $result = $response->json();
            
            if (!isset($result['candidates'][0]['content']['parts'][0]['text'])) {
                throw new \Exception('Invalid response format');
            }

            $textResponse = $result['candidates'][0]['content']['parts'][0]['text'];
            
            Log::info('Gemini: Response received', ['length' => strlen($textResponse)]);

            return $this->parseGeminiResponse($textResponse);

        } catch (\Exception $e) {
            Log::error('Gemini Scan Error', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine()
            ]);
            throw $e;
        }
    }

    protected function createPrompt(): string
    {
        return <<<PROMPT
Analisis gambar nota/struk pembelian ini dan ekstrak informasi berikut dalam format JSON yang valid.

Ekstrak data berikut:
1. Nama supplier/toko (jika ada)
2. Tanggal transaksi (format: YYYY-MM-DD)
3. Kategori pengeluaran (pilih salah satu: Bahan Baku, Operasional, Peralatan, Gaji, Lainnya)
4. Daftar item yang dibeli dengan detail:
   - nama: nama produk/item
   - qty: jumlah (numeric, jika tidak ada set 1)
   - satuan: satuan (kg, liter, pcs, pack, dll - jika tidak ada set null)
   - harga: harga satuan atau harga total per item (numeric only, tanpa simbol)

Format JSON yang diharapkan:
{
  "supplier": "Nama Toko",
  "tanggal": "2025-11-13",
  "kategori": "Bahan Baku",
  "catatan": "Catatan singkat (opsional)",
  "items": [
    {
      "nama": "Nama Item",
      "qty": 5,
      "satuan": "Kg",
      "harga": 150000
    }
  ]
}

PENTING:
- Hanya return JSON, tidak ada teks tambahan
- Jika qty tidak tertulis, gunakan 1
- Jika satuan tidak jelas, gunakan null
- Harga harus angka saja tanpa "Rp" atau simbol lain
- Jika tanggal tidak jelas, gunakan tanggal hari ini
- Kategori harus salah satu dari: Bahan Baku, Operasional, Peralatan, Gaji, Lainnya
- Pastikan JSON valid dan bisa di-parse
PROMPT;
    }

    protected function parseGeminiResponse(string $response): array
    {
        $response = preg_replace('/```json\s*/', '', $response);
        $response = preg_replace('/```\s*/', '', $response);
        $response = trim($response);

        $data = json_decode($response, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            Log::error('JSON Parse Error', [
                'response' => $response,
                'error' => json_last_error_msg()
            ]);
            throw new \Exception('Failed to parse JSON: ' . json_last_error_msg());
        }

        $this->validateScanResult($data);

        return $data;
    }

    protected function validateScanResult(array &$data): void
    {
        if (!isset($data['items']) || !is_array($data['items']) || empty($data['items'])) {
            throw new \Exception('No items found in receipt');
        }

        $data['supplier'] = $data['supplier'] ?? 'Unknown Supplier';
        $data['tanggal'] = $data['tanggal'] ?? date('Y-m-d');
        $data['kategori'] = $data['kategori'] ?? 'Lainnya';
        $data['catatan'] = $data['catatan'] ?? '';

        foreach ($data['items'] as $index => &$item) {
            if (empty($item['nama'])) {
                throw new \Exception("Item {$index}: missing nama");
            }
            if (!isset($item['harga']) || !is_numeric($item['harga'])) {
                throw new \Exception("Item {$index}: invalid harga");
            }
            
            $item['qty'] = $item['qty'] ?? 1;
            $item['satuan'] = $item['satuan'] ?? null;
        }
    }
}