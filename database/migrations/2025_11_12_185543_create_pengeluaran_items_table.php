<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('pengeluaran_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pengeluaran_id')
                ->constrained('pengeluaran')
                ->onDelete('cascade');
            $table->string('nama_item');
            $table->decimal('qty', 10, 2)->nullable();
            $table->string('satuan')->nullable();
            $table->decimal('harga_satuan', 15, 2);
            $table->decimal('subtotal', 15, 2);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pengeluaran_items');
    }
};
