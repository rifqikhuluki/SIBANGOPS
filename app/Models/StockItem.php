<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $id
 * @property string $nama_bahan
 * @property string $kategori
 * @property string $satuan
 * @property float $stok_minimal
 * @property bool $is_active
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property \Illuminate\Support\Carbon|null $deleted_at
 * @property-read mixed $current_stock
 * @property-read mixed $is_low_stock
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\StockOpnameDetail> $opnameDetails
 * @property-read int|null $opname_details_count
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem active()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem byCategory($kategori)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem lowStock()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem onlyTrashed()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem whereDeletedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem whereIsActive($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem whereKategori($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem whereNamaBahan($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem whereSatuan($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem whereStokMinimal($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem withTrashed(bool $withTrashed = true)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockItem withoutTrashed()
 * @mixin \Eloquent
 */
class StockItem extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'nama_bahan',
        'kategori',
        'satuan',
        'stok_minimal',
        'is_active',
    ];

    protected $casts = [
        'stok_minimal' => 'float',
        'is_active' => 'boolean',
    ];

    protected $appends = ['current_stock'];

    /**
     *  mendapatkan stok terkini dari opname terbaru 
     **/
    public function getCurrentStockAttribute()
    {
        $latestDetail = $this->opnameDetails()
            ->whereHas('stockOpname', function ($query) {
                $query->where('status', 'completed');
            })
            ->orderBy('created_at', 'desc')
            ->first();

        return $latestDetail ? (float) $latestDetail->stok_saat_ini : 0;
    }

    /**
     *  periksa stok dibawah minimal 
     **/
    public function getIsLowStockAttribute()
    {
        return $this->current_stock < $this->stok_minimal;
    }

    /**
     *  mendapatkan semua detail opname untuk item
     **/
    public function opnameDetails()
    {
        return $this->hasMany(StockOpnameDetail::class, 'stock_item_id');
    }

    /**
     * Scope untuk item aktif
     * 
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope filter berdasarkan kategori
     */
    public function scopeByCategory($query, $kategori)
    {
        return $query->where('kategori', $kategori);
    }

    /**
     * Scope untuk stok item rendah
     * 
     */
    public function scopeLowStock($query)
    {
        return $query->where('is_active', true)
            ->whereRaw('(SELECT stok_saat_ini FROM stock_opname_details 
                WHERE stock_item_id = stock_items.id 
                AND stock_opname_id IN (
                    SELECT id FROM stock_opnames WHERE status = "completed"
                ) 
                ORDER BY created_at DESC LIMIT 1) < stok_minimal');
    }
}