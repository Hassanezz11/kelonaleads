<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Company extends Model
{
    use HasFactory, SoftDeletes;

    public const SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

    protected $fillable = [
        'user_id',
        'name',
        'website',
        'sector',
        'size',
        'city',
        'country',
        'linkedin_url',
        'custom_attributes',
    ];

    protected function casts(): array
    {
        return [
            'custom_attributes' => 'array',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Company $company) {
            $company->uuid ??= (string) Str::uuid();
        });
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function prospects()
    {
        return $this->hasMany(Prospect::class);
    }

    public function deals()
    {
        return $this->hasMany(Deal::class);
    }

    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        if (! $term) {
            return $query;
        }

        return $query->where(function (Builder $q) use ($term) {
            $q->where('name', 'like', "%{$term}%")
                ->orWhere('website', 'like', "%{$term}%")
                ->orWhere('sector', 'like', "%{$term}%");
        });
    }

    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        return $user->canViewAllData() ? $query : $query->where('user_id', $user->id);
    }
}
