<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PengeluaranItem extends Model
{
    use HasFactory;

    protected $table = 'pengeluaran_items';

    protected $fillable = [
        'pengeluaran_id',
        'nama_item',
        'qty',
        'satuan',
        'harga_satuan',
        'subtotal'
    ];

    protected $casts = [
        'qty' => 'decimal:2',
        'harga_satuan' => 'decimal:2',
        'subtotal' => 'decimal:2',
    ];

    /**
     * mendpatkan pengeluaran yang memiliki items
     */
    public function pengeluaran(): BelongsTo{
        return $this->belongsTo(Pengeluaran::class, 'pengeluaran_id');
    }

    public function getFormattedSubtotalAttribute(): string{
        return 'Rp ' . number_format($this->subtotal, 0, ',', '.');
    }
}
