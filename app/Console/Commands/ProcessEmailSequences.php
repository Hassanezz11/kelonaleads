<?php

namespace App\Console\Commands;

use App\Models\EmailSequenceEnrollment;
use App\Services\EmailDispatchService;
use App\Services\EmailGenerationService;
use Illuminate\Console\Command;

class ProcessEmailSequences extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:process-email-sequences';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send the next due step for every active email sequence enrollment.';

    public function handle(EmailDispatchService $dispatcher, EmailGenerationService $generator): int
    {
        $enrollments = EmailSequenceEnrollment::query()
            ->dueForSend()
            ->with(['prospect', 'sequence.steps.template'])
            ->get();

        $sent = 0;

        foreach ($enrollments as $enrollment) {
            $steps = $enrollment->sequence->steps;
            $step = $steps->get($enrollment->current_step);

            if (! $step || ! $enrollment->prospect) {
                $enrollment->update(['status' => 'completed', 'completed_at' => now(), 'next_send_at' => null]);

                continue;
            }

            if (! $enrollment->prospect->gdpr_consent) {
                // EmailDispatchService would also refuse to send this, but
                // stopping the enrollment here avoids silently "completing"
                // a sequence that never actually delivered anything.
                $enrollment->update(['status' => 'stopped', 'next_send_at' => null]);

                continue;
            }

            if ($step->use_ai_generation) {
                $draft = $generator->generate($enrollment->prospect, $step->tone ?? 'professional');
                $subject = $draft['subject'];
                $body = $draft['body'];
            } elseif ($step->template) {
                $subject = $step->template->subject;
                $body = $step->template->body_html;
            } else {
                $enrollment->update(['status' => 'stopped']);

                continue;
            }

            $dispatcher->send(
                $enrollment->prospect,
                $enrollment->sequence->user,
                $subject,
                $body,
                $step->template_id,
                $enrollment->id,
                $step->id,
            );

            $nextStep = $steps->get($enrollment->current_step + 1);

            $enrollment->update([
                'current_step' => $enrollment->current_step + 1,
                'next_send_at' => $nextStep ? now()->addDays($nextStep->delay_days) : null,
                'status' => $nextStep ? 'active' : 'completed',
                'completed_at' => $nextStep ? null : now(),
            ]);

            $sent++;
        }

        $this->info("Sent {$sent} sequence email(s).");

        return self::SUCCESS;
    }
}
