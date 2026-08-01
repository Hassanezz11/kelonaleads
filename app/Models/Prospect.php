<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Prospect extends Model
{
    /** @use HasFactory<\Database\Factories\ProspectFactory> */
    use HasFactory, SoftDeletes;

    public const STAGES = ['lead', 'prospect', 'negotiation', 'client', 'lost', 'inactive'];

    public const SOURCES = ['linkedin', 'manual', 'web', 'import', 'referral', 'other', 'scraped'];

    protected $fillable = [
        'user_id',
        'company_id',
        'first_name',
        'last_name',
        'email',
        'phone',
        'job_title',
        'company_name',
        'company_website',
        'linkedin_url',
        'source',
        'score',
        'stage',
        'gdpr_consent',
        'custom_attributes',
    ];

    protected function casts(): array
    {
        return [
            'score' => 'integer',
            'gdpr_consent' => 'boolean',
            'custom_attributes' => 'array',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Prospect $prospect) {
            $prospect->uuid ??= (string) Str::uuid();
        });
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    public function deals()
    {
        return $this->hasMany(Deal::class);
    }

    public function activities()
    {
        return $this->hasMany(Activity::class)->latest();
    }

    public function tags()
    {
        return $this->belongsToMany(Tag::class);
    }

    public function syncTagNames(array $names): void
    {
        $tagIds = collect($names)
            ->map(fn ($name) => trim((string) $name))
            ->filter()
            ->unique()
            ->map(fn (string $name) => Tag::query()->firstOrCreate(
                ['user_id' => $this->user_id, 'name' => $name],
            )->id);

        $this->tags()->sync($tagIds);
    }

    public function getFullNameAttribute(): string
    {
        return trim("{$this->first_name} {$this->last_name}");
    }

    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        if (! $term) {
            return $query;
        }

        return $query->where(function (Builder $q) use ($term) {
            $q->where('first_name', 'like', "%{$term}%")
                ->orWhere('last_name', 'like', "%{$term}%")
                ->orWhere('email', 'like', "%{$term}%")
                ->orWhere('company_name', 'like', "%{$term}%")
                ->orWhere('job_title', 'like', "%{$term}%");
        });
    }

    public function scopeScoreBetween(Builder $query, ?int $min, ?int $max): Builder
    {
        if ($min !== null) {
            $query->where('score', '>=', $min);
        }

        if ($max !== null) {
            $query->where('score', '<=', $max);
        }

        return $query;
    }

    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        return $user->canViewAllData() ? $query : $query->where('user_id', $user->id);
    }
}
