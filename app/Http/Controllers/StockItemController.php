<?php

namespace App\Http\Controllers;

use App\Models\StockItem;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StockItemController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $filterKategori = $request->get('kategori', 'all');
        $query = StockItem::latest();

        if($request->has('search') && $request->search != null ){
            $query->whereAny(['nama_bahan'], 'like', '%' . $request->search .  '%');
        }

         if ($filterKategori !== 'all') {
        $query->where('kategori', $filterKategori);
    }

        $items = $query->paginate(5)->withQueryString();

        return Inertia::render('Stock/Items/Index', ['items' => $items, 'filters' => [
            'kategori' => $filterKategori]]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Stock/Items/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validate = $request->validate([
            'nama_bahan' => 'required|string|max:255|unique:stock_items,nama_bahan',
            'kategori' => 'required|string',
            'satuan' => 'required|string',
            'stok_minimal' => 'required|numeric|min:0',
            'is_active' => 'boolean'
        ]);

        StockItem::create($validate);

        return redirect()
            ->route('stok-items.index')
            ->with('message', 'item berhasil ditambahkan');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(StockItem $stok_item)
    {
        // dd($stok_item->toArray());
        return Inertia::render('Stock/Items/Edit', ['item' => $stok_item]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, StockItem $stok_item)
    {
        $validate = $request->validate([
            'nama_bahan' => 'required|string',
            'kategori' => 'required|string',
            'satuan' => 'required|string',
            'stok_minimal' => 'required|numeric',
            'is_active' => 'required|boolean',
        ]);

        $stok_item->update($validate);

        return redirect()->route('stok-items.index')
            ->with('message', 'Item berhasil diupdate');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(StockItem $stok_item)
    {
        $stok_item->delete();

        return redirect()->route('stok-items.index')
            ->with('message', 'Item berhasil dihapus');
    }
}
