<?php

use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\KasirController;
use App\Http\Controllers\LaporanPemasukkanController;
use App\Http\Controllers\LaporanPengeluaranController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\PengeluaranController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\StockItemController;
use App\Http\Controllers\StockOpnameController;
use App\Http\Controllers\UserController;
use App\Http\Middleware\Loggedin;
use App\Http\Middleware\LoginCheck;

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use Spatie\Permission\Contracts\Permission;

// Public invoice
Route::get('/invoice/{nomor_invoice}', [InvoiceController::class, 'show'])->name('invoice.show');

Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'login'])->name('login');
    Route::post('/login/process', [LoginController::class, 'process'])->name('login.process');
});

Route::middleware(['web', 'auth'])->group(function () {
    Route::get('/', fn() => Inertia::render('Dashboard'))->name('dashboard');
    Route::post('/logout', [LoginController::class, 'logout'])->name('logout');
    Route::resource('menu', MenuController::class);
    Route::resource('user', UserController::class);
    Route::resource('roles', RoleController::class);
    Route::resource('permission', PermissionController::class);
    Route::get('/kasir', [KasirController::class, 'index']);

    // Halaman Kasir
    Route::get('/kasir', [KasirController::class, 'index'])->name('kasir.index');
    
    // Proses transaksi (Bayar Sekarang & Bayar Nanti)
    Route::post('/kasir/transaksi', [KasirController::class, 'store'])->name('kasir.store');
    
    // Lihat detail transaksi
    Route::get('/kasir/transaksi/{id}', [KasirController::class, 'show'])->name('kasir.show');
    
    // List Open Bills
    Route::get('/kasir/open-bills', [KasirController::class, 'getOpenBills'])->name('kasir.open-bills');
    
    // Bayar Open Bill (cicilan/lunas)
    Route::post('/kasir/open-bill/{id}/pay', [KasirController::class, 'payOpenBill'])->name('kasir.pay-open-bill');
    
    // Kirim invoice via WhatsApp
    Route::get('/kasir/transaksi/{id}/whatsapp', [KasirController::class, 'sendWhatsApp'])->name('kasir.whatsapp');

        //List Pesanan/Transaksi
    Route::get('/kasir/transaksi', [KasirController::class, 'transactions'])->name('kasir.transactions');

    Route::resource('stok-items', StockItemController::class);

    Route::get('stok-opname', [StockOpnameController::class, 'index'])->name('stok-opname.index');

    Route::get('stok-opname/create', [StockOpnameController::class, 'create'])->name('stok-opname.create');

    Route::post('/stok-opname', [StockOpnameController::class, 'store'])->name('stok-opname.store');

    Route::get('stok-opname/{stockOpname}/edit', [StockOpnameController::class, 'edit'])->name('stok-opname.edit');

    Route::put('stok-opname/{stockOpname}', [StockOpnameController::class, 'update'])->name('stok-opname.update');

    Route::get('stok-opname/{stockOpname}', [StockOpnameController::class, 'show'])->name('stok-opname.show');

    Route::delete('stok-opname/{stockOpname}', [StockOpnameController::class, 'destroy'])->name('stok-opname.destroy');

    Route::resource('pengeluaran', PengeluaranController::class);

    Route::post('pengeluaran/scan-nota', [PengeluaranController::class, 'scanNota'])->name('pengeluaran.scan');
    
    Route::get('laporan-pengeluaran', [LaporanPengeluaranController::class, 'index'])->name('laporan-pengeluaran.index');

    Route::get('/laporan-pengeluaran/export/excel', [LaporanPengeluaranController::class, 'exportExcel'])
    ->name('laporan-pengeluaran.export.excel');

    Route::get('/laporan-pengeluaran/export/pdf', [LaporanPengeluaranController::class, 'exportPdf'])
    ->name('laporan-pengeluaran.export.pdf');

    Route::get('laporan-pemasukkan', [LaporanPemasukkanController::class, 'index'])->name('laporan-pemasukkan.index');

    Route::get('/laporan-pemasukkan/export/excel', [LaporanPemasukkanController::class, 'exportExcel'])
    ->name('laporan-pemasukkan.export.excel');

    Route::get('/laporan-pemasukkan/export/pdf', [LaporanPemasukkanController::class, 'exportPdf'])
    ->name('laporan-pemasukkan.export.pdf');
});









// Route::get('/', function () {
//     return Inertia::render('welcome', [
//         'canRegister' => Features::enabled(Features::registration()),
//     ]);
// })->name('home');

// Route::middleware(['auth', 'verified'])->group(function () {
//     Route::get('dashboard', function () {
//         return Inertia::render('dashboard');
//     })->name('dashboard');
// });

// require __DIR__.'/settings.php';
