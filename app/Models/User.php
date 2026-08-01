<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    /**
     * Five-tier role system. Owner/Admin/Manager can see every user's data;
     * Commercial/Viewer only see their own. Only Owner/Admin can manage user
     * accounts. Viewer is read-only regardless of visibility scope.
     *
     * @var list<string>
     */
    public const ROLES = ['owner', 'admin', 'manager', 'commercial', 'viewer'];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'is_active',
        'approved_at',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'two_factor_confirmed_at',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'two_factor_secret',
        'two_factor_recovery_codes',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'two_factor_secret' => 'encrypted',
            'two_factor_recovery_codes' => 'encrypted:array',
            'two_factor_confirmed_at' => 'datetime',
            'approved_at' => 'datetime',
        ];
    }

    public function isOwner(): bool
    {
        return $this->role === 'owner';
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isManager(): bool
    {
        return $this->role === 'manager';
    }

    public function isCommercial(): bool
    {
        return $this->role === 'commercial';
    }

    public function isViewer(): bool
    {
        return $this->role === 'viewer';
    }

    /**
     * Owner, Admin, and Manager see every user's records; Commercial and
     * Viewer only see their own (enforced via each model's visibleTo scope).
     */
    public function canViewAllData(): bool
    {
        return in_array($this->role, ['owner', 'admin', 'manager'], true);
    }

    /**
     * Only Owner and Admin can create/edit/deactivate other user accounts.
     */
    public function canManageUsers(): bool
    {
        return in_array($this->role, ['owner', 'admin'], true);
    }

    /**
     * Viewer can see everything canViewAllData() grants but never write.
     */
    public function isReadOnly(): bool
    {
        return $this->role === 'viewer';
    }

    public function hasTwoFactorEnabled(): bool
    {
        return $this->two_factor_secret !== null && $this->two_factor_confirmed_at !== null;
    }

    /**
     * Self-registered accounts start unapproved and can't log in until an
     * Owner/Admin approves them. Accounts created directly via team
     * management are approved immediately (see UserManagementController).
     */
    public function isApproved(): bool
    {
        return $this->approved_at !== null;
    }

    public function prospects()
    {
        return $this->hasMany(Prospect::class);
    }

    public function tags()
    {
        return $this->hasMany(Tag::class);
    }

    public function companies()
    {
        return $this->hasMany(Company::class);
    }
}
