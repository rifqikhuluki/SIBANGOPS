<?php

use App\Http\Controllers\DashboardController;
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
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard')->middleware('permission:dashboard');
    Route::post('/logout', [LoginController::class, 'logout'])->name('logout');
    Route::resource('menu', MenuController::class)->middleware('permission:kelola menu');
    Route::resource('user', UserController::class)->middleware('permission:kelola pengguna');
    Route::resource('roles', RoleController::class)->middleware('permission:kelola pengguna');
    Route::resource('permission', PermissionController::class)->middleware('permission:kelola pengguna');

    // Halaman Kasir
    Route::get('/kasir', [KasirController::class, 'index'])->name('kasir.index')->middleware('permission:kasir');
    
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
    Route::get('/kasir/transaksi', [KasirController::class, 'transactions'])->name('kasir.transactions')->middleware('permission:list pesanan');

    Route::post('/kasir/transaksi/{id}/send-whatsapp', [KasirController::class, 'sendWhatsApp']);

    Route::resource('stok-items', StockItemController::class)->middleware('permission:items stock');

    Route::get('stok-opname', [StockOpnameController::class, 'index'])->name('stok-opname.index')->middleware('permission:stock opname');

    Route::get('stok-opname/create', [StockOpnameController::class, 'create'])->name('stok-opname.create')->middleware('permission:stock opname');

    Route::post('/stok-opname', [StockOpnameController::class, 'store'])->name('stok-opname.store')->middleware('permission:stock opname');

    Route::get('stok-opname/{stockOpname}/edit', [StockOpnameController::class, 'edit'])->name('stok-opname.edit')->middleware('permission:stock opname');

    Route::put('stok-opname/{stockOpname}', [StockOpnameController::class, 'update'])->name('stok-opname.update')->middleware('permission:stock opname');

    Route::get('stok-opname/{stockOpname}', [StockOpnameController::class, 'show'])->name('stok-opname.show')->middleware('permission:stock opname');

    Route::delete('stok-opname/{stockOpname}', [StockOpnameController::class, 'destroy'])->name('stok-opname.destroy')->middleware('permission:stock opname');

    Route::resource('pengeluaran', PengeluaranController::class)->middleware('permission:kelola pengeluaran');

    Route::post('pengeluaran/scan-nota', [PengeluaranController::class, 'scanNota'])->name('pengeluaran.scan')->middleware('permission:kelola pengeluaran');
    
    Route::get('laporan-pengeluaran', [LaporanPengeluaranController::class, 'index'])->name('laporan-pengeluaran.index')->middleware('permission:kelola laporan');

    Route::get('/laporan-pengeluaran/export/excel', [LaporanPengeluaranController::class, 'exportExcel'])
    ->name('laporan-pengeluaran.export.excel')->middleware('permission:kelola laporan');

    Route::get('/laporan-pengeluaran/export/pdf', [LaporanPengeluaranController::class, 'exportPdf'])
    ->name('laporan-pengeluaran.export.pdf')->middleware('permission:kelola laporan');

    Route::get('laporan-pemasukkan', [LaporanPemasukkanController::class, 'index'])->name('laporan-pemasukkan.index')->middleware('permission:kelola laporan');

    Route::get('/laporan-pemasukkan/export/excel', [LaporanPemasukkanController::class, 'exportExcel'])
    ->name('laporan-pemasukkan.export.excel')->middleware('permission:kelola laporan');

    Route::get('/laporan-pemasukkan/export/pdf', [LaporanPemasukkanController::class, 'exportPdf'])
    ->name('laporan-pemasukkan.export.pdf')->middleware('permission:kelola laporan');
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
