<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use PragmaRX\Google2FA\Google2FA;

/**
 * Optional TOTP-based MFA. Setup stores a secret + recovery codes right away
 * (unconfirmed); the account only starts requiring MFA at login once the
 * user proves they can generate a valid code via confirm().
 */
class MfaController extends Controller
{
    public function status(Request $request)
    {
        return response()->json([
            'enabled' => $request->user()->hasTwoFactorEnabled(),
        ]);
    }

    public function setup(Request $request)
    {
        $user = $request->user();

        if ($user->hasTwoFactorEnabled()) {
            return response()->json(['message' => 'MFA is already enabled. Disable it first to reconfigure.'], 422);
        }

        $google2fa = new Google2FA;
        $secret = $google2fa->generateSecretKey();
        $recoveryCodes = collect(range(1, 8))
            ->map(fn () => Str::upper(Str::random(4).'-'.Str::random(4)))
            ->all();

        $user->update([
            'two_factor_secret' => $secret,
            'two_factor_recovery_codes' => $recoveryCodes,
            'two_factor_confirmed_at' => null,
        ]);

        return response()->json([
            'secret' => $secret,
            'otpauth_url' => $google2fa->getQRCodeUrl('Kelonaleads', $user->email, $secret),
            'recovery_codes' => $recoveryCodes,
        ]);
    }

    public function confirm(Request $request)
    {
        $request->validate(['code' => ['required', 'string']]);

        $user = $request->user();

        if (!$user->two_factor_secret) {
            return response()->json(['message' => 'Start MFA setup first.'], 422);
        }

        if (!(new Google2FA)->verifyKey($user->two_factor_secret, trim($request->code))) {
            return response()->json(['message' => 'That code is incorrect. Check your authenticator app and try again.'], 422);
        }

        $user->update(['two_factor_confirmed_at' => now()]);

        return response()->json(['message' => 'MFA enabled.', 'enabled' => true]);
    }

    public function disable(Request $request)
    {
        $request->validate(['password' => ['required', 'string']]);

        $user = $request->user();

        if (!Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Incorrect password.'], 422);
        }

        $user->update([
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_confirmed_at' => null,
        ]);

        return response()->json(['message' => 'MFA disabled.', 'enabled' => false]);
    }
}
