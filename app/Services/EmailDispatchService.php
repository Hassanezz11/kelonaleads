<?php

namespace App\Services;

use App\Mail\OutreachEmail;
use App\Models\EmailSend;
use App\Models\Prospect;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

class EmailDispatchService
{
    public function __construct(
        private readonly EmailPersonalizationService $personalization,
        private readonly EmailTrackingService $tracking,
    ) {
    }

    /**
     * Personalize, instrument for tracking, record, and send (via the configured
     * mail driver — 'log' locally) a single email to a prospect.
     *
     * Never sends to a prospect with gdpr_consent = false — the EmailSend row
     * is still created (for a full, honest audit trail) but with status
     * 'blocked_consent', and no mail is dispatched.
     */
    public function send(
        Prospect $prospect,
        User $user,
        string $subject,
        string $bodyHtml,
        ?int $templateId = null,
        ?int $enrollmentId = null,
        ?int $sequenceStepId = null,
    ): EmailSend {
        $subject = $this->personalization->render($subject, $prospect);
        $bodyHtml = $this->personalization->render($bodyHtml, $prospect);

        $send = EmailSend::create([
            'user_id' => $user->id,
            'enrollment_id' => $enrollmentId,
            'sequence_step_id' => $sequenceStepId,
            'prospect_id' => $prospect->id,
            'template_id' => $templateId,
            'subject' => $subject,
            'body_html' => $bodyHtml,
            'status' => 'queued',
        ]);

        if (! $prospect->gdpr_consent) {
            $send->update(['status' => 'blocked_consent']);

            return $send;
        }

        $instrumented = $this->tracking->instrument($bodyHtml, $send->tracking_token);

        try {
            if ($prospect->email) {
                Mail::to($prospect->email)->send(new OutreachEmail($subject, $instrumented));
            }

            $send->update(['status' => 'sent', 'sent_at' => now()]);
        } catch (\Throwable) {
            $send->update(['status' => 'failed']);
        }

        return $send;
    }
}
