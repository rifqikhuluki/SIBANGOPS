<?php

namespace App\Http\Controllers;

use App\Exports\PemasukkanExport;
use App\Services\Laporan\PemasukkanService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class LaporanPemasukkanController extends Controller
{
    protected $pemasukkanService;

    public function __construct(PemasukkanService $pemasukkanService)
    {
        $this->pemasukkanService = $pemasukkanService;
    }

    public function Index(Request $request){
      
        $bulan = $request->input('bulan', now()->month);
        $tahun = $request->input('tahun', now()->year);
        $metode = $request->input('metode', 'semua');
        $search = $request->input('search', '');

        $ringkasan = $this->pemasukkanService->getRingkasan($bulan, $tahun);
        $trendHarian = $this->pemasukkanService->getTrendHarian($bulan, $tahun);
        $metodePembayaran = $this->pemasukkanService->getMetodePembayaran($bulan, $tahun);
        $produkTerlaris = $this->pemasukkanService->getProdukTerlaris($bulan, $tahun);
        $transaksi = $this->pemasukkanService->getTransaksi($bulan, $tahun, $metode, $search);
        $metodeList = $this->pemasukkanService->getMetodeList();

        $summary = [
            'total' => $ringkasan['total_pemasukan'],
            'totalTransaksi' => $ringkasan['jumlah_transaksi'],
            'rataRata' => $ringkasan['rata_rata_transaksi'],
            'perubahan' => $ringkasan['perubahan_bulan_lalu'],
            'hariTertinggi' => [
                'tanggal' => $ringkasan['hari_tertinggi'],
                'total' => $ringkasan['nilai_tertinggi'],
            ],
        ];

         $trendData = collect($trendHarian)->map(fn($item) => [
            'tanggal' => $item['tanggal'],
            'total' => $item['pemasukan'],
        ])->toArray();

        $metodeData = collect($metodePembayaran)->map(fn($item) => [
            'name' => $item['nama'],
            'value' => $item['persentase'],
            'total' => $item['nilai'],
            'transaksi' => $item['transaksi'],
            'color' => $item['warna'],
        ])->toArray();

        $produkData = collect($produkTerlaris)->map(fn($item) => [
            'nama' => $item['nama'],
            'qty' => $item['qty'],
            'nilai' => $item['nilai'],
        ])->toArray();

        return Inertia::render('Laporan/Pemasukkan/Index', [
            'summary' => $summary,
            'trendData' => $trendData,
            'metodeData' => $metodeData,
            'produkData' => $produkData,
            'penjualan' => $transaksi,
            'metodeList' => $metodeList,
            'filters' => [
                'bulan' => (string) $bulan,
                'tahun' => (string) $tahun,
                'metode' => $metode,
                'search' => $search,
            ],
        ]);
    }

    public function exportExcel(Request $request)
    {
        $bulan = $request->input('bulan', now()->month);
        $tahun = $request->input('tahun', now()->year);
        
        $namaBulan = $this->getNamaBulan($bulan);
        $filename = "laporan-pemasukkan-{$namaBulan}-{$tahun}.xlsx";
        
        return Excel::download(new PemasukkanExport($bulan, $tahun, $this->pemasukkanService), $filename);
    }

    public function exportPdf(Request $request)
    {
        $bulan = $request->input('bulan', now()->month);
        $tahun = $request->input('tahun', now()->year);
        
        // Get data untuk PDF
        $ringkasan = $this->pemasukkanService->getRingkasan($bulan, $tahun);
        $metodePembayaran = $this->pemasukkanService->getMetodePembayaran($bulan, $tahun);
        $produkTerlaris = $this->pemasukkanService->getProdukTerlaris($bulan, $tahun);
        $transaksi = $this->pemasukkanService->getAllTransaksi($bulan, $tahun);
        
        $summary = [
            'total' => $ringkasan['total_pemasukan'],
            'totalTransaksi' => $ringkasan['jumlah_transaksi'],
            'rataRata' => $ringkasan['rata_rata_transaksi'],
            'perubahan' => $ringkasan['perubahan_bulan_lalu'],
            'hariTertinggi' => [
                'tanggal' => $ringkasan['hari_tertinggi'],
                'total' => $ringkasan['nilai_tertinggi'],
            ],
        ];

        $metodeData = collect($metodePembayaran)->map(fn($item) => [
            'name' => $item['nama'],
            'value' => $item['persentase'],
            'total' => $item['nilai'],
            'color' => $item['warna'],
        ])->toArray();

        $produkData = $produkTerlaris;

        $namaBulan = $this->getNamaBulanLengkap($bulan, $tahun);
        
        $data = [
            'summary' => $summary,
            'metodeData' => $metodeData,
            'produkData' => $produkData,
            'penjualan' => $transaksi,
            'namaBulan' => $namaBulan,
        ];
        
        $pdf = Pdf::loadView('exports.laporan-pemasukkan', $data);
        $pdf->setPaper('a4', 'portrait');
        
        $filename = "laporan-pemasukkan-{$this->getNamaBulan($bulan)}-{$tahun}.pdf";
        
        return $pdf->download($filename);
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