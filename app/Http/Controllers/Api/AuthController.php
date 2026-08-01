<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use PragmaRX\Google2FA\Google2FA;

class AuthController extends Controller
{
    /**
     * Public self-registration always creates a Commercial account — any
     * client-supplied role is ignored. Higher-privilege accounts (Owner,
     * Admin, Manager, Viewer) can only be created by an existing Owner/Admin
     * via UserManagementController, so nobody can self-promote through this
     * endpoint. The account is left unapproved (approved_at null) and issued
     * no token — it can't log in until an Owner/Admin approves it from
     * Settings > Team.
     */
    public function register(Request $request)
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'commercial',
            'approved_at' => null,
        ]);

        return response()->json([
            'message' => 'Your account has been created and is pending approval from an administrator. You can log in once it\'s approved.',
            'pending_approval' => true,
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        if (!$user->is_active) {
            throw ValidationException::withMessages([
                'email' => ['This account has been deactivated. Contact an administrator.'],
            ]);
        }

        if (!$user->isApproved()) {
            throw ValidationException::withMessages([
                'email' => ['This account is still pending approval from an administrator.'],
            ]);
        }

        if ($user->hasTwoFactorEnabled()) {
            $challengeToken = (string) Str::uuid();
            Cache::put("mfa_challenge:{$challengeToken}", $user->id, now()->addMinutes(5));

            return response()->json([
                'mfa_required' => true,
                'challenge_token' => $challengeToken,
            ]);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'user' => $this->presentUser($user),
            'token' => $token,
        ]);
    }

    /**
     * Second step of login when the account has MFA enabled: exchanges a
     * short-lived challenge token + a TOTP code (or an unused recovery code)
     * for a real Sanctum token. The challenge token alone never authenticates
     * — it only proves the password step already passed.
     */
    public function mfaChallenge(Request $request)
    {
        $request->validate([
            'challenge_token' => ['required', 'string'],
            'code' => ['required', 'string'],
        ]);

        $cacheKey = "mfa_challenge:{$request->challenge_token}";
        $userId = Cache::get($cacheKey);

        if (!$userId) {
            throw ValidationException::withMessages([
                'challenge_token' => ['This login challenge has expired. Please log in again.'],
            ]);
        }

        $user = User::find($userId);

        if (!$user || !$user->is_active || !$user->isApproved()) {
            Cache::forget($cacheKey);

            throw ValidationException::withMessages([
                'challenge_token' => ['This login challenge is no longer valid.'],
            ]);
        }

        if (!$this->verifyTwoFactorCode($user, $request->code)) {
            throw ValidationException::withMessages([
                'code' => ['The provided code is incorrect.'],
            ]);
        }

        Cache::forget($cacheKey);

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'user' => $this->presentUser($user),
            'token' => $token,
        ]);
    }

    /**
     * Accepts a live TOTP code, or consumes a one-time recovery code.
     */
    private function verifyTwoFactorCode(User $user, string $code): bool
    {
        $code = trim($code);

        if ((new Google2FA)->verifyKey($user->two_factor_secret, $code)) {
            return true;
        }

        $recoveryCodes = $user->two_factor_recovery_codes ?? [];

        if (in_array($code, $recoveryCodes, true)) {
            $user->update([
                'two_factor_recovery_codes' => array_values(array_diff($recoveryCodes, [$code])),
            ]);

            return true;
        }

        return false;
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout successful',
        ]);
    }

    public function me(Request $request)
    {
        return response()->json([
            'user' => $this->presentUser($request->user()),
        ]);
    }

    private function presentUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'two_factor_enabled' => $user->hasTwoFactorEnabled(),
        ];
    }
}
