<?php 

namespace App\Services\Laporan;

use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class PemasukkanService
{
    public function getRingkasan(int $bulan, int $tahun): array
    {
        $startDate = Carbon::create($tahun, $bulan, 1)->startOfMonth();
        $endDate = Carbon::create($tahun, $bulan, 1)->endOfMonth();

        $prevStartDate = $startDate->copy()->subMonth()->startOfMonth();
        $prevEndDate = $startDate->copy()->subMonth()->endOfMonth();

        $totalPemasukan = Transaction::whereBetween('created_at', [$startDate, $endDate])
            ->where('status', 'completed')
            ->sum('total');
        
        $jumlahTransaksi = Transaction::whereBetween('created_at', [$startDate, $endDate])
            ->where('status', 'completed')
            ->count();
        
        $prevPemasukan = Transaction::whereBetween('created_at', [$prevStartDate, $prevEndDate])
            ->where('status', 'completed')
            ->sum('total');
        
        $perubahanBulanLalu = $prevPemasukan > 0 
            ? round((($totalPemasukan - $prevPemasukan) / $prevPemasukan) * 100, 1)
            : 0;
        
        $rataRataTransaksi = $jumlahTransaksi > 0 
            ? round($totalPemasukan / $jumlahTransaksi)
            : 0;
        
        // Cari hari dengan pemasukan tertinggi
        $hariTertinggi = Transaction::whereBetween('created_at', [$startDate, $endDate])
            ->whereIn('status', ['completed', 'paid'])
            ->select(DB::raw('DATE(created_at) as tanggal'), DB::raw('SUM(total) as total'))
            ->groupBy('tanggal')
            ->orderByDesc('total')
            ->first();
        
        return [
            'total_pemasukan' => (float) $totalPemasukan,
            'jumlah_transaksi' => $jumlahTransaksi,
            'rata_rata_transaksi' => $rataRataTransaksi,
            'perubahan_bulan_lalu' => $perubahanBulanLalu,
            'hari_tertinggi' => $hariTertinggi 
                ? Carbon::parse($hariTertinggi->tanggal)->format('d M Y')
                : '-',
            'nilai_tertinggi' => $hariTertinggi ? (float) $hariTertinggi->total : 0,
        ];
    }

    public function getTrendHarian(int $bulan, int $tahun): array
    {
        $startDate = Carbon::create($tahun, $bulan, 1)->startOfMonth();
        $endDate = Carbon::create($tahun, $bulan, 1)->endOfMonth();

        $data = Transaction::whereBetween('created_at', [$startDate, $endDate])
            ->whereIn('status', ['completed', 'paid'])
            ->select(
                DB::raw('DATE(created_at) as tanggal'),
                DB::raw('SUM(total) as pemasukan')
            )
            ->groupBy('tanggal')
            ->orderBy('tanggal')
            ->get();
        
        return $data->map(function ($item) {
            return [
                'tanggal' => Carbon::parse($item->tanggal)->format('j M'),
                'pemasukan' => (float) $item->pemasukan,
            ];
        })->toArray();
    }

    public function getMetodePembayaran(int $bulan, int $tahun): array
    {
        $startDate = Carbon::create($tahun, $bulan, 1)->startOfMonth();
        $endDate = Carbon::create($tahun, $bulan, 1)->endOfMonth();

        $total = Transaction::whereBetween('created_at', [$startDate, $endDate])
            ->whereIn('status', ['completed', 'paid'])
            ->sum('total');
        
        $data = Transaction::whereBetween('created_at', [$startDate, $endDate])
            ->whereIn('status', ['completed', 'paid'])
            ->select(
                'metode_pembayaran',
                DB::raw('SUM(total) as nilai'),
                DB::raw('COUNT(*) as transaksi')
            )
            ->groupBy('metode_pembayaran')
            ->orderByDesc('nilai')
            ->get();
        
        $metodeStyles = $this->getMetodeStyles();

        return $data->map(function ($item) use ($total, $metodeStyles) {
            $persentase = $total > 0 
                ? round(($item->nilai / $total) * 100, 1)
                : 0;

            $metode = $item->metode_pembayaran ?? 'Cash';
            $style = $metodeStyles[$metode] ?? $metodeStyles['default'];

            return [
                'nama' => $metode,
                'nilai' => (float) $item->nilai,
                'persentase' => $persentase,
                'transaksi' => (int) $item->transaksi,
                'warna' => $style['warna'],
            ];
        })->toArray();
    }

    public function getProdukTerlaris(int $bulan, int $tahun, int $limit = 10): array
    {
        $startDate = Carbon::create($tahun, $bulan, 1)->startOfMonth();
        $endDate = Carbon::create($tahun, $bulan, 1)->endOfMonth();

        $data = DB::table('transaction_items')
            ->join('transactions', 'transaction_items.transaction_id', '=', 'transactions.id')
            ->join('menus', 'transaction_items.id_menu', '=', 'menus.id_menu')
            ->whereBetween('transactions.created_at', [$startDate, $endDate])
            ->whereIn('transactions.status', ['completed', 'paid'])
            ->select(
                'menus.nama_menu as nama_produk',
                DB::raw('SUM(transaction_items.quantity) as total_qty'),
                DB::raw('SUM(transaction_items.subtotal) as total_nilai')
            )
            ->groupBy('menus.id_menu', 'menus.nama_menu')
            ->orderByDesc('total_qty')
            ->limit($limit)
            ->get();

        return $data->map(function ($item) {
            return [
                'nama' => $item->nama_produk,
                'qty' => (int) $item->total_qty,
                'nilai' => (float) $item->total_nilai,
            ];
        })->toArray();
    }

    public function getTransaksi(
        int $bulan, 
        int $tahun, 
        ?string $metode = 'semua', 
        ?string $search = '', 
        int $perPage = 10
    ): LengthAwarePaginator {
        $startDate = Carbon::create($tahun, $bulan, 1)->startOfMonth();
        $endDate = Carbon::create($tahun, $bulan, 1)->endOfMonth();

        // Normalize parameters
        $metode = $metode ?? 'semua';
        $search = $search ?? '';

        $query = Transaction::with(['items.menu'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->whereIn('status', ['completed', 'paid']);

        // Filter by metode pembayaran
        if ($metode !== 'semua') {
            $query->where('metode_pembayaran', $metode);
        }

        // Search
        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('nomor_invoice', 'like', "%{$search}%")
                  ->orWhere('nama_pelanggan', 'like', "%{$search}%")
                  ->orWhere('whatsapp_pelanggan', 'like', "%{$search}%")
                  ->orWhereHas('items.menu', function ($q3) use ($search) {
                      $q3->where('nama_menu', 'like', "%{$search}%");
                  });
            });
        }

        $transactions = $query->orderByDesc('created_at')->paginate($perPage);

        // Transform data
        $transactions->getCollection()->transform(function ($item) {
            // Get items description
            $itemsDesc = $item->items->count() > 0
                ? $item->items->map(function ($i) {
                    return "{$i->quantity}x {$i->menu->nama_menu}";
                })->join(', ')
                : '-';
            
            $jumlahItem = $item->items->sum('quantity');

            return [
                'id' => $item->id,
                'invoice' => $item->nomor_invoice,
                'tanggal' => Carbon::parse($item->created_at)->format('d M Y H:i'),
                'pelanggan' => $item->nama_pelanggan ?? 'Umum',
                'items' => $itemsDesc,
                'jumlah_item' => $jumlahItem,
                'metode_pembayaran' => $item->metode_pembayaran ?? 'Cash',
                'total' => (float) $item->total,
            ];
        });

        return $transactions;
    }

    public function getAllTransaksi(int $bulan, int $tahun): array
    {
        $startDate = Carbon::create($tahun, $bulan, 1)->startOfMonth();
        $endDate = Carbon::create($tahun, $bulan, 1)->endOfMonth();

        $transactions = Transaction::with(['items.menu'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->whereIn('status', ['completed', 'paid'])
            ->orderByDesc('created_at')
            ->get();

        return $transactions->map(function ($item) {
            // Get items description
            $itemsDesc = $item->items->count() > 0
                ? $item->items->map(function ($i) {
                    return "{$i->quantity}x {$i->menu->nama_menu}";
                })->join(', ')
                : '-';
            
            $jumlahItem = $item->items->sum('quantity');

            return [
                'id' => $item->id,
                'invoice' => $item->nomor_invoice,
                'tanggal' => Carbon::parse($item->created_at)->format('d M Y H:i'),
                'pelanggan' => $item->nama_pelanggan ?? 'Umum',
                'items' => $itemsDesc,
                'jumlah_item' => $jumlahItem,
                'metode_pembayaran' => $item->metode_pembayaran ?? 'Cash',
                'total' => (float) $item->total,
            ];
        })->toArray();
    }

    public function getMetodeList(): array
    {
        return Transaction::select('metode_pembayaran')
            ->whereIn('status', ['completed', 'paid'])
            ->whereNotNull('metode_pembayaran')
            ->distinct()
            ->orderBy('metode_pembayaran')
            ->pluck('metode_pembayaran')
            ->toArray();
    }

    private function getMetodeStyles(): array
    {
        return [
            'cash' => ['warna' => '#10B981'],
            'qris' => ['warna' => '#3B82F6'],
            'default' => ['warna' => '#6B7280'],
        ];
    }
}