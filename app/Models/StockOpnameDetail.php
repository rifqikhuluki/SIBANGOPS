<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use PhpParser\Node\Expr\FuncCall;

/**
 * @property int $id
 * @property int $stock_opname_id
 * @property int $stock_item_id
 * @property float $stok_sebelum
 * @property float $stok_saat_ini
 * @property float $selisih
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read mixed $is_below_minimum
 * @property-read mixed $is_significant_differnce
 * @property-read mixed $percentage_change
 * @property-read \App\Models\StockItem $stockItem
 * @property-read \App\Models\StockOpname $stockOpname
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail whereSelisih($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail whereStockItemId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail whereStockOpnameId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail whereStokSaatIni($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail whereStokSebelum($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpnameDetail withDifference()
 * @mixin \Eloquent
 */
class StockOpnameDetail extends Model
{
    use HasFactory;

    protected $table = 'stock_opname_details';

    protected $fillable = [
        'stock_opname_id',
        'stock_item_id',
        'stok_sebelum',
        'stok_saat_ini',
        'selisih',
    ];

    protected $casts = [
        'stok_sebelum' => 'float',
        'stok_saat_ini' => 'float',
        'selisih' => 'float',
    ];


    /**
     * boot method selisih
     */
    public static function boot(){
        parent::boot();

        static::saving(function($model){
            $model->selisih = $model->stok_saat_ini - $model->stok_sebelum;
        });
    }

    /**
     * mendpatakan stok opname yang memiliki detail
     */
    public function stockOpname(){
        return $this->belongsTo(StockOpname::class, 'stock_opname_id');
    }

    /**
     * mendapatkan stok item
     */
    public function stockItem(){
        return $this->belongsTo(StockItem::class, 'stock_item_id');
    }

    /**
     * kalkulasi persentase perubahan
     */
    public function getPercentageChangeAttribute(){
        if($this->stok_sebelum == 0){
            return 0;
        }

        return round(($this->selisih / $this->stok_sebelum) * 100, 2);
    }

    /**
     * cek jika perbedaan significant lebih dari 30%
     */
    public function getIsSignificantDiffernceAttribute() {
        return abs($this->percentage_change) > 30;
    }

    /**
     * cek stok dibawah minimal
     */
    public function getIsBelowMinimumAttribute(){
        return $this->stok_sebelum < $this->stockItem->stok_saat_ini;
    }

    /**
     * scope untuk item dengan selisih
     */
    public function scopeWithDifference($query){
        return $query->where('difference', '!=', 0);
    }

    /**
     * scope untuk item yang memiliki selisih signifikan
     */
    public function getIsSignificantDiffernce($query){
        return $query->whereRaw('ABS((difference / NULLIF(previous_stock, 0)) * 100) > 30');
    }
}
