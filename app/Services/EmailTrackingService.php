<?php

namespace App\Services;

class EmailTrackingService
{
    /**
     * Rewrite outbound links to route through the click-tracking redirect and
     * append an open-tracking pixel. Requires a public APP_URL to actually work
     * outside localhost.
     */
    public function instrument(string $html, string $token): string
    {
        $html = $this->rewriteLinks($html, $token);

        $pixel = '<img src="'.route('email-tracking.open', $token).'" width="1" height="1" alt="" style="display:none" />';

        return $html.$pixel;
    }

    private function rewriteLinks(string $html, string $token): string
    {
        return preg_replace_callback(
            '/href="(https?:\/\/[^"]+)"/i',
            fn ($matches) => 'href="'.route('email-tracking.click', $token).'?url='.urlencode($matches[1]).'"',
            $html
        );
    }
}
