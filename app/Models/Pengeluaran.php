<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pengeluaran extends Model
{
    use HasFactory;

    protected $table = 'pengeluaran';

    protected $fillable = [
        'tanggal',
        'kategori',
        'supplier',
        'total',
        'catatan',
        'bukti_foto',
        'input_by',
    ];

    protected $casts = [
        'tanggal' => 'date',
        'total' => 'decimal:2',
    ];

    protected $appends = ['bukti_foto_url'];

    public function getBuktiFotoUrlAttribute()
    {
        if ($this->bukti_foto) {
            return asset('storage/' . $this->bukti_foto);
        }
        return null;
    }

    /**
     * mendapatkan items untuk pengeluaran
     */
    public function items():HasMany{
        return $this->hasMany(PengeluaranItem::class, 'pengeluaran_id');
    }

    /**
     * format total
     */
    public function getFormattedTotalAttribute(){
        return 'Rp ' . number_format($this->total, 0, ',', '.');
    }
}
