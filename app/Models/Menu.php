<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id_menu
 * @property string $nama_menu
 * @property string $kategori
 * @property numeric $harga
 * @property bool $is_active
 * @property string|null $image
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu active()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu byKategori($kategori)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu whereHarga($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu whereIdMenu($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu whereImage($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu whereIsActive($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu whereKategori($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu whereNamaMenu($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Menu whereUpdatedAt($value)
 * @mixin \Eloquent
 */
class Menu extends Model
{
    use HasFactory;

    protected $table = 'menus';

    protected $primaryKey = 'id_menu';

    protected $fillable = [
        'nama_menu',
        'kategori',
        'harga',
        'is_active',
        'image'
    ];

    protected $casts = [
        'harga' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    public function scopeActive($query){
        return $query->where('is_active', true);
    }

    public function scopeByKategori($query, $kategori){
        return $query->where('kategori', $kategori);
    }
}
