<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

/**
 * "API keys" are Sanctum personal access tokens under a friendlier name —
 * there's no separate key store. This keeps auth to a single mechanism
 * (one revocation model, one verification path) instead of running a
 * parallel API-key system alongside Sanctum tokens.
 */
class UserApiKeyController extends Controller
{
    public function index(Request $request)
    {
        $tokens = $request->user()->tokens()
            ->orderByDesc('created_at')
            ->get(['id', 'name', 'abilities', 'last_used_at', 'created_at']);

        return response()->json(['data' => $tokens]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
        ]);

        $token = $request->user()->createToken($data['name']);

        return response()->json([
            'message' => 'API key created. Copy it now — it will not be shown again.',
            'plain_text_token' => $token->plainTextToken,
            'data' => [
                'id' => $token->accessToken->id,
                'name' => $token->accessToken->name,
                'created_at' => $token->accessToken->created_at,
            ],
        ], 201);
    }

    public function destroy(Request $request, int $tokenId)
    {
        $deleted = $request->user()->tokens()->where('id', $tokenId)->delete();

        if (!$deleted) {
            return response()->json(['message' => 'API key not found.'], 404);
        }

        return response()->json(['message' => 'API key revoked.']);
    }
}
