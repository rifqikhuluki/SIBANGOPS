<?php

namespace App\Http\Controllers;

use App\Models\StockItem;
use App\Models\StockOpname;
use App\Models\StockOpnameDetail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class StockOpnameController extends Controller
{
    public function index(Request $request){

        $filterStatus = $request->get('status', 'all');
        $query = StockOpname::with(['details.stockItem'])
            ->orderBy('opname_date', 'desc')
            ->orderBy('created_at', 'desc');
        
        // Filter by status
         if ($filterStatus !== 'all') {
        $query->where('status', $filterStatus);
    }

        // Filter by search (nama karyawan)
        if ($request->filled('search')) {
            $query->where('nama_karyawan', 'like', '%' . $request->search . '%');
        }

        // Filter by date range
        if ($request->filled('start_date') && $request->filled('end_date')) {
            $query->dateRange($request->start_date, $request->end_date);
        }

        $opnames = $query->paginate(10)->withQueryString();

        return Inertia::render('Stock/StockOpname/Index', [
            'opnames' => $opnames,
            'filters' => $request->only(['status', 'search', 'start_date', 'end_date'])
        ]);
    }

    public function create(){

        $stockItems = StockItem::active()
            ->orderBy('kategori')
            ->orderBy('nama_bahan')
            ->get()
            ->map(function ($item){
                $latestDetail = StockOpnameDetail::where('stock_item_id', $item->id)
                    ->whereHas('stockOpname', function ($query) {
                        $query->where('status', 'completed');
                    })
                    ->latest()
                    ->first();
                
                $stokSebelum = $latestDetail ? $latestDetail->stok_saat_ini : 0;

                return [
                    'id' => $item->id,
                    'nama_bahan' => $item->nama_bahan,
                    'kategori'=> $item->kategori,
                    'satuan' => $item->satuan,
                    'stok_minimal' => $item->stok_minimal,
                    'stok_sebelum' => $stokSebelum,
                    'stok_saat_ini' => 0,
                    'is_active' => $item->is_active,
                ];
            });
        return Inertia::render('Stock/StockOpname/Create', [
            'stockItems' => $stockItems,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'opname_date' => 'required|date',
            'shift' => 'required|string|in:Pagi,Malam',
            'nama_karyawan' => 'required|string|max:255',
            'notes' => 'nullable|string',
            'status' => 'required|in:draft,completed',
            'items' => 'required|array|min:1',
            'items.*.stock_item_id' => 'required|exists:stock_items,id',
            'items.*.stok_sebelum' => 'required|numeric|min:0',
            'items.*.stok_saat_ini' => 'required|numeric|min:0',
        ]);

        try {
            DB::beginTransaction();

            $opname = StockOpname::create([
                'opname_date' => $validated['opname_date'],
                'shift' => $validated['shift'],
                'nama_karyawan' => $validated['nama_karyawan'],
                'notes' => $validated['notes'] ?? null,
                'status' => $validated['status'],
            ]);

            foreach ($validated['items'] as $item) {
                StockOpnameDetail::create([
                    'stock_opname_id' => $opname->id,
                    'stock_item_id' => $item['stock_item_id'],
                    'stok_sebelum' => $item['stok_sebelum'],
                    'stok_saat_ini' => $item['stok_saat_ini'],
                ]);
            }

            DB::commit();

            return redirect()->route('stok-opname.index', $opname)
                ->with('success', 'Stock opname berhasil dibuat');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Terjadi kesalahan: ' . $e->getMessage());
        }
    }

public function edit(StockOpname $stockOpname)
{   
    if (!$stockOpname->canBeEdited()) {
        return back()->with('error', 'Stock opname yang sudah completed tidak dapat diedit');
    }

    $stockOpname->load('details.stockItem');

    $mappedDetails = $stockOpname->details->map(function($detail) {
        return [
            'id' => $detail->id,
            'stock_item_id' => $detail->stock_item_id,
            'nama_bahan' => $detail->stockItem->nama_bahan,
            'kategori' => $detail->stockItem->kategori,
            'satuan' => $detail->stockItem->satuan,
            'stok_sebelum' => (float) $detail->stok_sebelum,
            'stok_saat_ini' => (float) $detail->stok_saat_ini,
            'selisih' => (float) $detail->selisih,
        ];
    });

    $stockItems = StockItem::active()
        ->orderBy('kategori')
        ->orderBy('nama_bahan')
        ->get()
        ->map(function($item) {
            return [
                'id' => $item->id,
                'nama_bahan' => $item->nama_bahan,
                'kategori' => $item->kategori,
                'satuan' => $item->satuan,
                'stok_minimal' => (float) $item->stok_minimal,
                'stok_saat_ini' => 0,
            ];
        });


    return Inertia::render('Stock/StockOpname/Edit', [
            'opname' => [
                'id' => $stockOpname->id,
                'opname_date' => $stockOpname->formatted_date,
                'shift' => $stockOpname->shift,
                'nama_karyawan' => $stockOpname->nama_karyawan,
                'notes' => $stockOpname->notes ?? '',
                'status' => $stockOpname->status,
                'details' => $mappedDetails,
            ],
            'stockItems' => $stockItems,
        ]);
    }

    public function update(Request $request, StockOpname $stockOpname){

        if(!$stockOpname->canBeEdited()){
            return back()->with('error', 'Stock opname yang sudah completed tidak dapat diedit');
        }

        $validated = $request->validate([
            'opname_date' => 'required|date',
            'shift' => 'required|string|in:Pagi,Malam',
            'nama_karyawan' => 'required|string',
            'notes' => 'nullable|string',
            'status' => 'required|in:draft,completed',
            'items' => 'required|array|min:1',
            'items.*.stock_item_id' => 'required|exists:stock_items,id',
            'items.*.stok_sebelum' => 'required|numeric|min:0',
            'items.*.stok_saat_ini' => 'required|numeric|min:0',
        ]);

        try {

            DB::beginTransaction();

            $stockOpname->update([
                'opname_date' => $validated['opname_date'],
                'shift' => $validated['shift'],
                'nama_karyawan' => $validated['nama_karyawan'],
                'notes' => $validated['notes'] ?? null,
                'status' => $validated['status'],
            ]);

            $stockOpname->details()->delete();
            
            foreach ($validated['items'] as $item) {
                StockOpnameDetail::create([
                    'stock_opname_id' => $stockOpname->id,
                    'stock_item_id' => $item['stock_item_id'],
                    'stok_sebelum' => $item['stok_sebelum'],
                    'stok_saat_ini' => $item['stok_saat_ini'],
                ]);
            }

            DB::commit();

             return redirect()->route('stok-opname.index', $stockOpname)
                ->with('success', 'Stock opname berhasil diupdate');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Terjadi kesalahan: ' . $e->getMessage());
        }
    }

    public function show(StockOpname $stockOpname){

         $stockOpname->load(['details.stockItem']);

        return Inertia::render('Stock/StockOpname/Show', [
            'opname' => $stockOpname,
            'details' => $stockOpname->details->map(function ($detail) {
                return [
                    'id' => $detail->id,
                    'nama_bahan' => $detail->stockItem->nama_bahan,
                    'kategori' => $detail->stockItem->kategori,
                    'satuan' => $detail->stockItem->satuan,
                    'stok_sebelum' => $detail->stok_sebelum,
                    'stok_saat_ini' => $detail->stok_saat_ini,
                    'selisih' => $detail->selisih,
                    'percentage_change' => $detail->percentage_change,
                    'is_significant_difference' => $detail->is_significant_difference,
                ];
            }),
            'summary' => [
                'total_items' => $stockOpname->total_items,
                'items_with_difference' => $stockOpname->items_with_difference,
            ],
        ]);
    }

    public function destroy(StockOpname $stockOpname) {
        
        if(!$stockOpname->canBeEdited()){
            return back()->with('error', 'Stock opname yang sudah completed tidak dapat dihapus');
        }

        try {
            DB::beginTransaction();

            $stockOpname->details()->delete();

            $stockOpname->delete();

            DB::commit();

            return redirect()->route('stok-opname.index')->with('success', 'Stock opname berhasil dihapus');
            
        }catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Terjadi kesalahan: ' . $e->getMessage());
        }
    }
}
