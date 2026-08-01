<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmailSend;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;

class EmailTrackingController extends Controller
{
    /**
     * 1x1 transparent GIF used as an open-tracking pixel.
     */
    private const PIXEL = "GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xFF\xFF\xFF!\xF9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;";

    public function open(string $token)
    {
        $send = EmailSend::query()->where('tracking_token', $token)->first();

        if ($send && ! $send->opened_at) {
            $send->update(['opened_at' => now()]);
        }

        return Response::make(self::PIXEL, 200, ['Content-Type' => 'image/gif']);
    }

    public function click(Request $request, string $token)
    {
        $send = EmailSend::query()->where('tracking_token', $token)->first();
        $url = $request->query('url');

        if ($send && $url && filter_var($url, FILTER_VALIDATE_URL) && str_starts_with($url, 'http')) {
            $send->clicks()->create(['url' => $url, 'clicked_at' => now()]);

            if (! $send->first_clicked_at) {
                $send->update(['first_clicked_at' => now()]);
            }

            return redirect()->away($url);
        }

        return redirect(config('app.frontend_url', '/'));
    }
}
