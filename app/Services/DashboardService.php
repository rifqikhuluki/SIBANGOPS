<?php

namespace App\Services;

use App\Models\Transaction;
use App\Models\Pengeluaran;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    /**
     * Get summary data - Total Pemasukan & Pengeluaran untuk tanggal tertentu
     */
    public function getSummary(string $tanggal): array
    {
        $date = Carbon::parse($tanggal);
        $startOfDay = $date->copy()->startOfDay();
        $endOfDay = $date->copy()->endOfDay();

        // Previous day for comparison
        $prevDate = $date->copy()->subDay();
        $prevStartOfDay = $prevDate->copy()->startOfDay();
        $prevEndOfDay = $prevDate->copy()->endOfDay();

        // Total Pemasukan hari ini
        $totalPemasukan = Transaction::whereBetween('created_at', [$startOfDay, $endOfDay])
            ->whereIn('status', ['completed', 'paid'])
            ->sum('total');

        $prevPemasukan = Transaction::whereBetween('created_at', [$prevStartOfDay, $prevEndOfDay])
            ->whereIn('status', ['completed', 'paid'])
            ->sum('total');

        $perubahanPemasukan = $prevPemasukan > 0
            ? round((($totalPemasukan - $prevPemasukan) / $prevPemasukan) * 100, 1)
            : 0;

        // Total Pengeluaran hari ini
        $totalPengeluaran = Pengeluaran::whereDate('tanggal', $date->toDateString())
            ->sum('total');

        $prevPengeluaran = Pengeluaran::whereDate('tanggal', $prevDate->toDateString())
            ->sum('total');

        $perubahanPengeluaran = $prevPengeluaran > 0
            ? round((($totalPengeluaran - $prevPengeluaran) / $prevPengeluaran) * 100, 1)
            : 0;

        return [
            'pemasukan' => [
                'total' => (float) $totalPemasukan,
                'perubahan' => $perubahanPemasukan,
            ],
            'pengeluaran' => [
                'total' => (float) $totalPengeluaran,
                'perubahan' => $perubahanPengeluaran,
            ],
        ];
    }

    /**
     * Get 5 menu terlaris untuk tanggal tertentu
     */
    public function getMenuTerlaris(string $tanggal, int $limit = 5): array
    {
        $date = Carbon::parse($tanggal);
        $startOfDay = $date->copy()->startOfDay();
        $endOfDay = $date->copy()->endOfDay();

        $data = DB::table('transaction_items')
            ->join('transactions', 'transaction_items.transaction_id', '=', 'transactions.id')
            ->join('menus', 'transaction_items.id_menu', '=', 'menus.id_menu')
            ->whereBetween('transactions.created_at', [$startOfDay, $endOfDay])
            ->whereIn('transactions.status', ['completed', 'paid'])
            ->select(
                'menus.nama_menu',
                DB::raw('SUM(transaction_items.quantity) as total_qty')
            )
            ->groupBy('menus.id_menu', 'menus.nama_menu')
            ->orderByDesc('total_qty')
            ->limit($limit)
            ->get();

        return $data->map(function ($item) {
            return [
                'nama_menu' => $item->nama_menu,
                'total_qty' => (int) $item->total_qty,
            ];
        })->toArray();
    }

    /**
     * Get metode pembayaran distribution untuk tanggal tertentu
     */
    public function getMetodePembayaran(string $tanggal): array
    {
        $date = Carbon::parse($tanggal);
        $startOfDay = $date->copy()->startOfDay();
        $endOfDay = $date->copy()->endOfDay();

        $data = Transaction::whereBetween('created_at', [$startOfDay, $endOfDay])
            ->whereIn('status', ['completed', 'paid'])
            ->select(
                'metode_pembayaran',
                DB::raw('SUM(total) as total'),
                DB::raw('COUNT(*) as jumlah_transaksi')
            )
            ->groupBy('metode_pembayaran')
            ->orderByDesc('total')
            ->get();

        return $data->map(function ($item) {
            return [
                'metode' => $item->metode_pembayaran ?? 'Cash',
                'total' => (float) $item->total,
                'jumlah_transaksi' => (int) $item->jumlah_transaksi,
            ];
        })->toArray();
    }

    /**
     * Get data pesanan with pagination untuk tanggal tertentu
     */
    public function getDataPesananPaginated(
        string $tanggal,
        ?string $status = 'all',
        ?string $search = '',
        int $perPage = 10,
        int $page = 1
    ) {
        $date = Carbon::parse($tanggal);
        $startOfDay = $date->copy()->startOfDay();
        $endOfDay = $date->copy()->endOfDay();

        $query = Transaction::with(['items.menu'])
            ->whereBetween('created_at', [$startOfDay, $endOfDay])
            ->whereIn('status', ['pending', 'completed', 'paid']);

        // Filter by status
        if ($status !== 'all') {
            if ($status === 'pending') {
                $query->where('status', 'pending');
            } elseif ($status === 'completed') {
                $query->whereIn('status', ['completed', 'paid']);
            }
        }

        // Search
        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('nomor_invoice', 'like', "%{$search}%")
                    ->orWhere('nama_pelanggan', 'like', "%{$search}%")
                    ->orWhere('whatsapp_pelanggan', 'like', "%{$search}%")
                    ->orWhereHas('items.menu', function ($q2) use ($search) {
                        $q2->where('nama_menu', 'like', "%{$search}%");
                    });
            });
        }

        $paginator = $query->orderByDesc('created_at')
            ->paginate($perPage, ['*'], 'page', $page);

        // Transform data
        $data = $paginator->getCollection()->map(function ($item) {
            $itemsDesc = $item->items->count() > 0
                ? $item->items->map(function ($i) {
                    return "{$i->quantity}x {$i->menu->nama_menu}";
                })->join(', ')
                : '-';

            $jumlahItem = $item->items->sum('quantity');
            $displayStatus = in_array($item->status, ['completed', 'paid']) 
                ? 'completed' 
                : 'pending';

            return [
                'id' => $item->id,
                'invoice' => $item->nomor_invoice,
                'tanggal' => Carbon::parse($item->created_at)->format('d M Y'),
                'pelanggan' => $item->nama_pelanggan ?? 'Umum',
                'items' => $itemsDesc,
                'qty' => $jumlahItem,
                'metode' => $item->metode_pembayaran ?? 'Cash',
                'total' => (float) $item->total,
                'status' => $displayStatus,
            ];
        });

        return [
            'data' => $data,
            'links' => $paginator->linkCollection()->toArray(),
            'meta' => [
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
                'total' => $paginator->total(),
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
            ],
        ];
    }

    /**
     * Get statistics count untuk tanggal tertentu
     */
    public function getStatistics(string $tanggal): array
    {
        $date = Carbon::parse($tanggal);
        $startOfDay = $date->copy()->startOfDay();
        $endOfDay = $date->copy()->endOfDay();

        $totalTransaksi = Transaction::whereBetween('created_at', [$startOfDay, $endOfDay])
            ->whereIn('status', ['completed', 'paid'])
            ->count();

        $transaksiPending = Transaction::whereBetween('created_at', [$startOfDay, $endOfDay])
            ->where('status', 'pending')
            ->count();

        $totalPengeluaran = Pengeluaran::whereDate('tanggal', $date->toDateString())
            ->count();

        return [
            'total_transaksi' => $totalTransaksi,
            'transaksi_pending' => $transaksiPending,
            'total_pengeluaran' => $totalPengeluaran,
        ];
    }
}