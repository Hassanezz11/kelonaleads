<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;

/**
 * Team management — gated entirely by the 'role:owner,admin' route
 * middleware, so every method here already runs as a manager-level user.
 *
 * The Owner role is fixed: it's provisioned once outside the app (seeder /
 * direct DB access) and can never be created, promoted to, or requested
 * through this controller — not even by an existing Owner. There is
 * intentionally no path to mint a second Owner from the UI.
 */
class UserManagementController extends Controller
{
    private const CREATABLE_ROLES = ['admin', 'manager', 'commercial', 'viewer'];

    public function index(Request $request)
    {
        return response()->json(['data' => $this->presentUsers(
            User::query()->whereNotNull('approved_at')
        )]);
    }

    /**
     * Self-registered accounts awaiting Owner/Admin approval.
     */
    public function pending(Request $request)
    {
        return response()->json(['data' => $this->presentUsers(
            User::query()->whereNull('approved_at')
        )]);
    }

    private function presentUsers($query)
    {
        return $query->orderBy('name')->get()->map(fn (User $user) => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'is_active' => $user->is_active,
            'two_factor_enabled' => $user->two_factor_confirmed_at !== null,
            'created_at' => $user->created_at,
        ]);
    }

    /**
     * Created directly by an Owner/Admin, so the account is approved
     * immediately — no approval step needed for accounts a manager vouches
     * for themselves.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users'],
            'password' => ['required', Rules\Password::defaults()],
            'role' => ['required', Rule::in(self::CREATABLE_ROLES)],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
            'approved_at' => now(),
        ]);

        return response()->json(['data' => $user->only(['id', 'name', 'email', 'role', 'is_active'])], 201);
    }

    /**
     * Approve a pending self-registration.
     */
    public function approve(Request $request, User $user)
    {
        if ($user->isApproved()) {
            return response()->json(['message' => 'This account is already approved.'], 422);
        }

        $user->update(['approved_at' => now()]);

        return response()->json(['message' => 'Account approved.']);
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'role' => ['sometimes', Rule::in(self::CREATABLE_ROLES)],
        ]);

        if ($user->id === $request->user()->id && isset($data['role']) && $data['role'] !== $user->role) {
            return response()->json(['message' => 'You cannot change your own role. Ask another Owner/Admin.'], 422);
        }

        if ($user->isOwner()) {
            return response()->json(['message' => 'The Owner account cannot be modified here.'], 403);
        }

        $user->update($data);

        return response()->json(['data' => $user->only(['id', 'name', 'email', 'role', 'is_active'])]);
    }

    /**
     * Pending self-registrations are rejected (hard-deleted — they never
     * became a real account with data of their own). Already-approved
     * accounts are deactivated instead: historical prospects/companies/deals
     * stay intact, and their active API tokens/sessions are revoked
     * immediately.
     */
    public function destroy(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'You cannot remove your own account.'], 422);
        }

        if ($user->isOwner()) {
            return response()->json(['message' => 'The Owner account cannot be removed.'], 403);
        }

        if (!$user->isApproved()) {
            $user->delete();

            return response()->json(['message' => 'Registration rejected.']);
        }

        $user->update(['is_active' => false]);
        $user->tokens()->delete();

        return response()->json(['message' => 'User deactivated.']);
    }

    public function reactivate(Request $request, User $user)
    {
        $user->update(['is_active' => true]);

        return response()->json(['message' => 'User reactivated.']);
    }
}
