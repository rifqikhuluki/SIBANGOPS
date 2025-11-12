<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property \Illuminate\Support\Carbon $opname_date
 * @property string|null $shift
 * @property string $nama_karyawan
 * @property string|null $notes
 * @property string $status
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\StockOpnameDetail> $details
 * @property-read int|null $details_count
 * @property-read mixed $formatted_date
 * @property-read mixed $items_with_difference
 * @property-read mixed $total_items
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname byEmployee($nama_karyawan)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname completed()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname dateRange($startDate, $endDate)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname draft()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname whereNamaKaryawan($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname whereNotes($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname whereOpnameDate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname whereShift($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname whereStatus($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|StockOpname whereUpdatedAt($value)
 * @mixin \Eloquent
 */
class StockOpname extends Model
{
    use HasFactory;

    protected $table = 'stock_opnames';

    protected $fillable = [
        'opname_date',
        'shift',
        'nama_karyawan',
        'notes',
        'status',
    ];

    protected $casts = [
        'opname_date' => 'datetime',
    ];

    protected $attributes = [
        'status' => 'draft',
    ];

    protected $appends = ['formatted_date'];

    public function getFormattedDateAttribute()
{
    return $this->opname_date ? \Carbon\Carbon::parse($this->opname_date)->format('Y-m-d') : null;
}
    /**
     * mendapatkan smua detail opname
     */
    public function details(){
        return $this->hasMany(StockOpnameDetail::class, 'stock_opname_id');
    }

    /**
     * hitung total item
     */
    public function getTotalItemsAttribute(){
        return $this->details()->count();
    }

    /**
     * hitung item dengan selisih
     */
    public function getItemsWithDifferenceAttribute(){
        return $this->details->where('selisih', '!=', 0)->count();
    }

    /**
     * scpoe untuk completed opname
     */
    public function scopeCompleted($query){
        return $query->where('status', 'completed');
    }

    /**
     * scope untuk draft opname
     */
    public function scopeDraft($query){
        return $query->where('status', 'draft');
    }

    /**
     * scope untuk filter waktu
     */
    public function scopeDateRange($query, $startDate, $endDate){
        return $query->whereBetween('opname_date', [$startDate, $endDate]);
    }

    /**
     * scope untuk filter karyawan
     */
    public function scopeByEmployee($query, $nama_karyawan){
        return $query->where('nama_karyawan', 'like', "%{$nama_karyawan}%");
    }

    /**
     * mark opname completed
     */
    public function markAsCompleted(){
        $this->update(['status' => 'completed']);
    }

    /**
     * check opname yang bisa di edit
     */
    public function canBeEdited(){
        return $this->status === 'draft';
    }
}
