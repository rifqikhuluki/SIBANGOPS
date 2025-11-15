<?php

namespace App\Http\Controllers;

use App\Exports\PengeluaranExport;
use App\Services\Laporan\PengeluaranService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpKernel\Event\RequestEvent;

class LaporanPengeluaranController extends Controller
{
     protected PengeluaranService $pengeluaranService;

    public function __construct(PengeluaranService $pengeluaranService)
    {
        $this->pengeluaranService = $pengeluaranService;
    }
    public function index(Request $request){
         $bulan = $request->input('bulan', now()->month);
        $tahun = $request->input('tahun', now()->year);
        $kategori = $request->input('kategori', 'semua');
        $search = $request->input('search', '');
        $perPage = $request->input('per_page', 10);

        $ringkasan = $this->pengeluaranService->getRingkasan($bulan, $tahun);

        $trendData = $this->pengeluaranService->getTrendHarian($bulan, $tahun);

        $kategoriBreakdown = $this->pengeluaranService->getKategoriBreakdown($bulan, $tahun);

        $perbandinganBulanan = $this->pengeluaranService->getPerbandinganBulanan($tahun, 6);

        $pengeluaran = $this->pengeluaranService->getTransaksi(
            $bulan, 
            $tahun, 
            $kategori, 
            $search, 
            $perPage
        );

        $kategoriList = $this->pengeluaranService->getKategoriList();

        $persentaseKategoriTerbesar = $ringkasan['total_pengeluaran'] > 0 
            ? round(($ringkasan['nilai_terbesar'] / $ringkasan['total_pengeluaran']) * 100, 1)
            : 0;
        
        return Inertia::render('Laporan/Pengeluaran/Index', [
            'summary' => [
                'total' => $ringkasan['total_pengeluaran'],
                'totalTransaksi' => $ringkasan['jumlah_transaksi'],
                'rataRata' => $ringkasan['rata_rata_transaksi'],
                'perubahan' => $ringkasan['perubahan_bulan_lalu'],
                'kategoriTerbesar' => [
                    'nama' => $ringkasan['kategori_terbesar'],
                    'total' => $ringkasan['nilai_terbesar'],
                    'persentase' => $persentaseKategoriTerbesar,
                ],
            ],
            'kategoriData' => $this->formatKategoriData($kategoriBreakdown),
            'trendData' => $this->formatTrendData($trendData),
            'perbandinganBulanan' => $this->formatPerbandinganBulanan($perbandinganBulanan),
            'pengeluaran' => $pengeluaran,
            'kategoriList' => $kategoriList,
            'filters' => [
                'bulan' => (string) $bulan,
                'tahun' => (string) $tahun,
                'kategori' => $kategori,
                'search' => $search,
            ],
        ]);
    }

    public function exportExcel(Request $request)
    {
        $bulan = $request->input('bulan', now()->month);
        $tahun = $request->input('tahun', now()->year);
        
        $namaBulan = $this->getNamaBulan($bulan);
        $filename = "laporan-pengeluaran-{$namaBulan}-{$tahun}.xlsx";
        
        return Excel::download(new PengeluaranExport($bulan, $tahun, $this->pengeluaranService), $filename);
    }

    public function exportPdf(Request $request)
    {
        $bulan = $request->input('bulan', now()->month);
        $tahun = $request->input('tahun', now()->year);
        
        // Get data untuk PDF
        $ringkasan = $this->pengeluaranService->getRingkasan($bulan, $tahun);
        $kategoriBreakdown = $this->pengeluaranService->getKategoriBreakdown($bulan, $tahun);
        $transaksi = $this->pengeluaranService->getAllTransaksi($bulan, $tahun); // Ambil semua tanpa pagination
        
        $persentaseKategoriTerbesar = $ringkasan['total_pengeluaran'] > 0 
            ? round(($ringkasan['nilai_terbesar'] / $ringkasan['total_pengeluaran']) * 100, 1)
            : 0;
        
        $summary = [
            'total' => $ringkasan['total_pengeluaran'],
            'totalTransaksi' => $ringkasan['jumlah_transaksi'],
            'rataRata' => $ringkasan['rata_rata_transaksi'],
            'perubahan' => $ringkasan['perubahan_bulan_lalu'],
            'kategoriTerbesar' => [
                'nama' => $ringkasan['kategori_terbesar'],
                'total' => $ringkasan['nilai_terbesar'],
                'persentase' => $persentaseKategoriTerbesar,
            ],
        ];

        $kategoriData = $this->formatKategoriData($kategoriBreakdown);

        $namaBulan = $this->getNamaBulanLengkap($bulan, $tahun);
        
        $data = [
            'summary' => $summary,
            'kategoriData' => $kategoriData,
            'pengeluaran' => $transaksi,
            'namaBulan' => $namaBulan,
        ];
        
        $pdf = Pdf::loadView('exports.laporan-pengeluaran', $data);
        $pdf->setPaper('a4', 'portrait');
        
        $filename = "laporan-pengeluaran-{$this->getNamaBulan($bulan)}-{$tahun}.pdf";
        
        return $pdf->download($filename);
    }

    
     /**
     * Format kategori data untuk frontend
     * 
     * @param array $kategoriBreakdown
     * @return array
     */
    private function formatKategoriData(array $kategoriBreakdown): array
    {
        $colors = [
            'Bahan Baku' => '#ef4444',
            'Gaji' => '#f59e0b',
            'Operasional' => '#3b82f6',
            'Marketing' => '#8b5cf6',
            'Sewa' => '#10b981',
            'Listrik' => '#f97316',
            'Air' => '#06b6d4',
            'Internet' => '#6366f1',
            'Peralatan' => '#84cc16',
            'Maintenance' => '#64748b',
        ];

        return array_map(function ($item) use ($colors) {
            return [
                'name' => $item['nama'],
                'value' => $item['persentase'],
                'total' => $item['nilai'],
                'color' => $colors[$item['nama']] ?? '#6b7280',
            ];
        }, $kategoriBreakdown);
    }

    /**
     * Format trend data untuk frontend
     */
    private function formatTrendData(array $trendData): array
    {
        return array_map(function ($item) {
            return [
                'tanggal' => $item['tanggal'],
                'total' => $item['pengeluaran'],
            ];
        }, $trendData);
    }

    /**
     * Format perbandingan bulanan untuk frontend (stacked bar chart)
     */
    private function formatPerbandinganBulanan(array $perbandinganBulanan): array
    {
        // Untuk stacked bar chart, kita perlu breakdown per kategori per bulan
        // Karena service hanya return total, kita perlu ambil data lebih detail
        
        $result = [];
        $tahun = now()->year;
        $currentMonth = now()->month;
        $limit = 6;
        $startMonth = max(1, $currentMonth - $limit + 1);

        $namaBulan = [
            1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr',
            5 => 'Mei', 6 => 'Jun', 7 => 'Jul', 8 => 'Ags',
            9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des'
        ];

        for ($i = $startMonth; $i <= $currentMonth; $i++) {
            $breakdown = $this->pengeluaranService->getKategoriBreakdown($i, $tahun);
            
            $monthData = [
                'bulan' => $namaBulan[$i],
                'bahanBaku' => 0,
                'gaji' => 0,
                'operasional' => 0,
                'marketing' => 0,
                'lainnya' => 0,
            ];

            foreach ($breakdown as $item) {
                $kategori = $item['nama'];
                $nilai = $item['nilai'];

                switch ($kategori) {
                    case 'Bahan Baku':
                        $monthData['bahanBaku'] = $nilai;
                        break;
                    case 'Gaji':
                        $monthData['gaji'] = $nilai;
                        break;
                    case 'Operasional':
                        $monthData['operasional'] = $nilai;
                        break;
                    case 'Marketing':
                        $monthData['marketing'] = $nilai;
                        break;
                    default:
                        $monthData['lainnya'] += $nilai;
                        break;
                }
            }

            $result[] = $monthData;
        }

        return $result;
    }

    private function getNamaBulan($bulan)
    {
        $namaBulan = [
            1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
            5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
            9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember'
        ];
        
        return $namaBulan[$bulan] ?? 'Unknown';
    }

    private function getNamaBulanLengkap($bulan, $tahun)
    {
        return $this->getNamaBulan($bulan) . ' ' . $tahun;
    }
}
