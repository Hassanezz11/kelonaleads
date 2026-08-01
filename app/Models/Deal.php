<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class Deal extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'pipeline_id',
        'stage_id',
        'prospect_id',
        'company_id',
        'title',
        'amount',
        'currency',
        'expected_close_date',
        'status',
        'closed_at',
        'last_activity_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'expected_close_date' => 'date',
            'closed_at' => 'datetime',
            'last_activity_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Deal $deal) {
            $deal->uuid ??= (string) Str::uuid();
            $deal->last_activity_at ??= now();
        });
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function pipeline()
    {
        return $this->belongsTo(Pipeline::class);
    }

    public function stage()
    {
        return $this->belongsTo(PipelineStage::class, 'stage_id');
    }

    public function prospect()
    {
        return $this->belongsTo(Prospect::class);
    }

    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    public function stageHistory()
    {
        return $this->hasMany(DealStageHistory::class)->latest();
    }

    /**
     * Move the deal to a new stage, recording history and updating derived status.
     */
    public function moveToStage(PipelineStage $stage, User $actor): void
    {
        $originalStageId = $this->stage_id;

        DealStageHistory::create([
            'deal_id' => $this->id,
            'from_stage_id' => $originalStageId,
            'to_stage_id' => $stage->id,
            'amount' => $this->amount,
            'user_id' => $actor->id,
        ]);

        $this->stage_id = $stage->id;
        $this->last_activity_at = now();

        if ($stage->is_won) {
            $this->status = 'won';
            $this->closed_at ??= now();
        } elseif ($stage->is_lost) {
            $this->status = 'lost';
            $this->closed_at ??= now();
        } else {
            $this->status = 'open';
            $this->closed_at = null;
        }

        $this->save();
    }

    public function touchActivity(): void
    {
        $this->update(['last_activity_at' => now()]);
    }

    public function scopeStale(Builder $query, int $days = 14): Builder
    {
        $threshold = Carbon::now()->subDays($days);

        return $query->where('status', 'open')
            ->where(function (Builder $q) use ($threshold) {
                $q->where('last_activity_at', '<', $threshold)
                    ->orWhereNull('last_activity_at');
            });
    }

    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        return $user->canViewAllData() ? $query : $query->where('user_id', $user->id);
    }
}
