<?php 

namespace App\Services\Laporan;

use App\Models\Pengeluaran;
use Carbon\Carbon;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class PengeluaranService{

    public function getRingkasan(int $bulan, int $tahun): array
    {
        $startDate = Carbon::create($tahun, $bulan, 1)->startOfMonth();
        $endDate = Carbon::create($tahun, $bulan, 1)->endOfMonth();

        $prevStartDate = $startDate->copy()->subMonth()->startOfMonth();
        $prevEndDate = $startDate->copy()->subMonth()->endOfMonth();

        $totalPengeluaran = Pengeluaran::whereBetween('tanggal', [$startDate, $endDate])
            ->sum('total');
        
        $jumlahTransaksi = Pengeluaran::whereBetween('tanggal', [$startDate, $endDate])
            ->count();
        
        $prevPengeluaran = Pengeluaran::whereBetween('tanggal', [$prevStartDate, $prevEndDate])
            ->sum('total');
        
        $perubahanBulanLalu = $prevPengeluaran > 0 
            ? round((($totalPengeluaran - $prevPengeluaran) / $prevPengeluaran) * 100, 1)
            : 0;
        
        $rataRataTransaksi = $jumlahTransaksi > 0 
            ? round($totalPengeluaran / $jumlahTransaksi)
            : 0;
        
         $kategoriTerbesar = Pengeluaran::whereBetween('tanggal', [$startDate, $endDate])
            ->select('kategori', DB::raw('SUM(total) as total'))
            ->groupBy('kategori')
            ->orderByDesc('total')
            ->first();
        
         return [
            'total_pengeluaran' => (float) $totalPengeluaran,
            'jumlah_transaksi' => $jumlahTransaksi,
            'rata_rata_transaksi' => $rataRataTransaksi,
            'perubahan_bulan_lalu' => $perubahanBulanLalu,
            'kategori_terbesar' => $kategoriTerbesar ? $kategoriTerbesar->kategori : '-',
            'nilai_terbesar' => $kategoriTerbesar ? (float) $kategoriTerbesar->total : 0,
        ];
    }

    public function getTrendHarian(int $bulan, int $tahun): array
    {
        $startDate = Carbon::create($tahun, $bulan, 1)->startOfMonth();
        $endDate = Carbon::create($tahun, $bulan, 1)->endOfMonth();

        $data = Pengeluaran::whereBetween('tanggal', [$startDate, $endDate])
            ->select(
                DB::raw('DATE(tanggal) as tanggal'),
                DB::raw('SUM(total) as pengeluaran')
            )
            ->groupBy('tanggal')
            ->orderBy('tanggal')
            ->get();
        
        return $data->map(function ($item) {
            return [
                'tanggal' => Carbon::parse($item->tanggal)->format('j M'),
                'pengeluaran' => (float) $item->pengeluaran,
            ];
        })->toArray();
    }

    public function getKategoriBreakdown(int $bulan, int $tahun): array
    {
        $startDate = Carbon::create($tahun, $bulan, 1)->startOfMonth();
        $endDate = Carbon::create($tahun, $bulan, 1)->endOfMonth();

        $total = Pengeluaran::whereBetween('tanggal', [$startDate, $endDate])
            ->sum('total');
        
        $data = Pengeluaran::whereBetween('tanggal', [$startDate, $endDate])
            ->select(
                'kategori',
                DB::raw('SUM(total) as nilai'),
                DB::raw('COUNT(*) as transaksi')
            )
            ->groupBy('kategori')
            ->orderByDesc('nilai')
            ->get();
        
        $kategoriStyles = $this->getKategoriStyles();

        return $data->map(function ($item) use ($total, $kategoriStyles) {
            $persentase = $total > 0 
                ? round(($item->nilai / $total) * 100, 1)
                : 0;

            $style = $kategoriStyles[$item->kategori] ?? $kategoriStyles['default'];

            return [
                'nama' => $item->kategori,
                'nilai' => (float) $item->nilai,
                'persentase' => $persentase,
                'transaksi' => (int) $item->transaksi,
                'icon' => $style['icon'],
                'warna' => $style['warna'],
            ];
        })->toArray();
    }

    public function getPerbandinganBulanan(int $tahun, int $limit = 6): array
    {
        $data = [];
        $currentMonth = now()->month;
        $startMonth = max(1, $currentMonth - $limit + 1);

        for ($i = $startMonth; $i <= $currentMonth; $i++) {
            $startDate = Carbon::create($tahun, $i, 1)->startOfMonth();
            $endDate = Carbon::create($tahun, $i, 1)->endOfMonth();

            $total = Pengeluaran::whereBetween('tanggal', [$startDate, $endDate])
                ->sum('total');

            $namaBulan = [
                1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr',
                5 => 'Mei', 6 => 'Jun', 7 => 'Jul', 8 => 'Ags',
                9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des'
            ];

            $data[] = [
                'bulan' => $namaBulan[$i],
                'pengeluaran' => (float) $total,
            ];
        }

        return $data;
    }

    public function getTransaksi(
        int $bulan, 
        int $tahun, 
        ?string $kategori = 'semua', 
        ?string $search = '', 
        int $perPage = 10
    ): LengthAwarePaginator {
        $startDate = Carbon::create($tahun, $bulan, 1)->startOfMonth();
        $endDate = Carbon::create($tahun, $bulan, 1)->endOfMonth();

        $query = Pengeluaran::with(['items'])
            ->whereBetween('tanggal', [$startDate, $endDate]);

        // Filter by category
        if ($kategori !== 'semua') {
            $query->where('kategori', $kategori);
        }

        // Search
        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('catatan', 'like', "%{$search}%")
                  ->orWhere('supplier', 'like', "%{$search}%")
                  ->orWhereHas('items', function ($q2) use ($search) {
                      $q2->where('nama_item', 'like', "%{$search}%");
                  });
            });
        }

        $pengeluaran = $query->orderByDesc('tanggal')->paginate($perPage);

        // Transform data
        $pengeluaran->getCollection()->transform(function ($item) {
            // Get items description
            $itemsDesc = $item->items->count() > 0
                ? $item->items->map(function ($i) {
                    return "{$i->qty} {$i->satuan} {$i->nama_item}";
                })->join(', ')
                : $item->catatan ?? '-';
            
            // Hitung total jumlah item
        $jumlahItem = $item->items->count() > 0 
            ? $item->items->count() 
            : 1; // Jika tidak ada items, default 1

            return [
                'id' => $item->id,
                'kode' => 'EXP-' . str_pad($item->id, 6, '0', STR_PAD_LEFT),
                'tanggal' => Carbon::parse($item->tanggal)->format('d M Y'),
                'keterangan' => $itemsDesc,
                'kategori' => $item->kategori,
                'supplier' => $item->supplier ?? '-',
                'jumlah' => (float) $item->total,
                'jumlah_item' => $jumlahItem,
                'bukti_foto' => $item->bukti_foto_url,
                'dicatat' => $item->input_by ?? 'Admin',
            ];
        });

        return $pengeluaran;
    }

    public function getAllTransaksi(int $bulan, int $tahun): array
    {
        $startDate = Carbon::create($tahun, $bulan, 1)->startOfMonth();
        $endDate = Carbon::create($tahun, $bulan, 1)->endOfMonth();

        $pengeluaran = Pengeluaran::with(['items'])
            ->whereBetween('tanggal', [$startDate, $endDate])
            ->orderByDesc('tanggal')
            ->get();

        return $pengeluaran->map(function ($item) {
            $itemsDesc = $item->items->count() > 0
                ? $item->items->map(function ($i) {
                    return "{$i->qty} {$i->satuan} {$i->nama_item}";
                })->join(', ')
                : $item->catatan ?? '-';

            return [
                'id' => $item->id,
                'kode' => 'EXP-' . str_pad($item->id, 6, '0', STR_PAD_LEFT),
                'tanggal' => Carbon::parse($item->tanggal)->format('d M Y'),
                'keterangan' => $itemsDesc,
                'kategori' => $item->kategori,
                'supplier' => $item->supplier ?? '-',
                'jumlah' => (float) $item->total,
                'dicatat' => $item->input_by ?? 'Admin',
            ];
        })->toArray();
    }

    public function getKategoriList(): array
    {
        return Pengeluaran::select('kategori')
            ->distinct()
            ->orderBy('kategori')
            ->pluck('kategori')
            ->toArray();
    }

    private function getKategoriStyles(): array
    {
        return [
            'Bahan Baku' => ['icon' => 'Package', 'warna' => '#EF4444'],
            'Gaji' => ['icon' => 'Users', 'warna' => '#F59E0B'],
            'Operasional' => ['icon' => 'Zap', 'warna' => '#3B82F6'],
            'Marketing' => ['icon' => 'Megaphone', 'warna' => '#8B5CF6'],
            'Sewa' => ['icon' => 'Home', 'warna' => '#10B981'],
            'Listrik' => ['icon' => 'Zap', 'warna' => '#F97316'],
            'Air' => ['icon' => 'Droplets', 'warna' => '#06B6D4'],
            'Internet' => ['icon' => 'Wifi', 'warna' => '#6366F1'],
            'Peralatan' => ['icon' => 'Wrench', 'warna' => '#84CC16'],
            'Maintenance' => ['icon' => 'Settings', 'warna' => '#64748B'],
            'default' => ['icon' => 'MoreHorizontal', 'warna' => '#6B7280'],
        ];
    }
}