<?php

namespace App\Http\Controllers;

use App\Models\Pengeluaran;
use App\Services\GeminiScanService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class PengeluaranController extends Controller
{
    protected $geminiService;

    public function __construct(GeminiScanService $geminiService)
    {
        $this->geminiService = $geminiService;
    }
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $filterKategori = $request->get('kategori', 'all');

        $query = Pengeluaran::with('items')
            ->withCount('items') 
            ->orderBy('tanggal', 'desc');
        
            if ($request->filled('start_date')) {
                $query->whereDate('tanggal', '>=', $request->start_date);
            }

            if ($request->filled('end_date')){
                $query->whereDate('tanggal', '<=', $request->end_date);
            }

            if ($filterKategori !== 'all') {
                $query->where('kategori', $filterKategori);
            }

           if ($request->filled('search')){
                $query->where(function($q) use ($request) {
                    $q->where('supplier', 'like', '%' . $request->search . '%')
                    ->orWhere('input_by', 'like', '%' . $request->search . '%');
                });
            }

            $pengeluarans = $query->paginate(10)->withQueryString();


        return Inertia::render('Pengeluaran/Index', [
            'pengeluarans' => $pengeluarans,
            'filters' => $request->only(['start_date', 'end_date', 'kategori', 'search'])]
        );
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Pengeluaran/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
{
    $validated = $request->validate([
        'tanggal' => 'required|date',
        'kategori' => 'required|string',
        'supplier' => 'required|string|max:255',
        'catatan' => 'nullable|string|max:1000',
        'bukti_foto' => 'nullable|image|mimes:jpeg,png,jpg|max:5120',
        'input_by' => 'required|string',
        'items' => 'required|array|min:1',
        'items.*.nama_item' => 'required|string|max:255',
        'items.*.qty' => 'nullable|numeric|min:0',
        'items.*.satuan' => 'nullable|string|max:50',
        'items.*.harga' => 'required|numeric|min:0',
    ]);

    try {
        DB::beginTransaction();

        $total = 0;
        foreach ($validated['items'] as $item) {
            $qty = $item['qty'] ?? 1;
            $harga = $item['harga'];
            $total += $qty * $harga;
        }

        $data = [
            'tanggal' => $validated['tanggal'],
            'kategori' => $validated['kategori'],
            'supplier' => $validated['supplier'],
            'total' => $total,
            'catatan' => $validated['catatan'] ?? null,
            'input_by' => $validated['input_by'],
        ];

        if ($request->hasFile('bukti_foto')) {
            $data['bukti_foto'] = $request->file('bukti_foto')->store('bukti_pengeluaran', 'public');
        }

        $pengeluaran = Pengeluaran::create($data);

        foreach ($validated['items'] as $item) {
            $qty = $item['qty'] ?? 1;
            $harga = $item['harga'];

            $pengeluaran->items()->create([
                'nama_item' => $item['nama_item'],
                'qty' => $qty,
                'satuan' => $item['satuan'] ?? null,
                'harga_satuan' => $harga,
                'subtotal' => $qty * $harga,
            ]);
        }

        DB::commit();

        return redirect()->route('pengeluaran.show', $pengeluaran)
            ->with('success', 'Pengeluaran berhasil ditambahkan');

    } catch (\Exception $e) {
        DB::rollback();
        return back()->withInput()->with('error', 'Gagal menambahkan pengeluaran: ' . $e->getMessage());
    }
}

    /**
     * Display the specified resource.
     */
    public function show(Pengeluaran $pengeluaran)
    {
        $pengeluaran->load('items');

        return Inertia::render('Pengeluaran/Show', [
            'pengeluaran' => $pengeluaran
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Pengeluaran $pengeluaran)
    {
        $pengeluaran->load('items');

        return Inertia::render('Pengeluaran/Edit',[
            'pengeluaran' => $pengeluaran
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Pengeluaran $pengeluaran)
{
    $validated = $request->validate([
        'tanggal' => 'required|date',
        'kategori' => 'required|string',
        'supplier' => 'required|string|max:255',
        'catatan' => 'nullable|string|max:1000',
        'bukti_foto' => 'nullable|image|mimes:jpeg,png,jpg|max:5120',
        'input_by' => 'required|string',
        'items' => 'required|array|min:1',
        'items.*.nama_item' => 'required|string|max:255',
        'items.*.qty' => 'nullable|numeric|min:0',
        'items.*.satuan' => 'nullable|string|max:50',
        'items.*.harga' => 'required|numeric|min:0',
    ]);

    try {
        DB::beginTransaction();

        $total = 0;
        foreach ($validated['items'] as $item) {
            $qty = $item['qty'] ?? 1;
            $harga = $item['harga'];
            $total += $qty * $harga;
        }

        $data = [
            'tanggal' => $validated['tanggal'],
            'kategori' => $validated['kategori'],
            'supplier' => $validated['supplier'],
            'total' => $total,
            'catatan' => $validated['catatan'] ?? null,
            'input_by' => $validated['input_by'],
        ];

        if ($request->hasFile('bukti_foto')) {
            if ($pengeluaran->bukti_foto) {
                Storage::disk('public')->delete($pengeluaran->bukti_foto);
            }
            $data['bukti_foto'] = $request->file('bukti_foto')->store('bukti_pengeluaran', 'public');
        }

        $pengeluaran->update($data);

        $pengeluaran->items()->delete();

        foreach ($validated['items'] as $item) {
            $qty = $item['qty'] ?? 1;
            $harga = $item['harga'];
            
            $pengeluaran->items()->create([
                'nama_item' => $item['nama_item'],
                'qty' => $qty,
                'satuan' => $item['satuan'] ?? null,
                'harga_satuan' => $harga,
                'subtotal' => $qty * $harga,
            ]);
        }

        DB::commit();

        return redirect()->route('pengeluaran.show', $pengeluaran)
            ->with('success', 'Pengeluaran berhasil diperbarui');

    } catch (\Exception $e) {
        DB::rollBack();
        return back()->withInput()->with('error', 'Gagal memperbarui pengeluaran: ' . $e->getMessage());
    }
}

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Pengeluaran $pengeluaran)
    {
        try {
            DB::beginTransaction();

            // Delete bukti foto
            if ($pengeluaran->bukti_foto) {
                Storage::disk('public')->delete($pengeluaran->bukti_foto);
            }

            // Delete items
            $pengeluaran->items()->delete();

            // Delete pengeluaran
            $pengeluaran->delete();

            DB::commit();

            return redirect()->route('pengeluaran.index')
                ->with('success', 'Pengeluaran berhasil dihapus');

        } catch (\Exception $e) {
            DB::rollBack();
            
            return back()
                ->with('error', 'Gagal menghapus pengeluaran: ' . $e->getMessage());
        }
    }

     /**
     * Scan nota using Gemini AI
     */
    public function scanNota(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg|max:5120',
        ]);

        try {
            $result = $this->geminiService->scanReceipt($request->file('image'));

            return response()->json([
                'success' => true,
                'data' => $result
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
}

