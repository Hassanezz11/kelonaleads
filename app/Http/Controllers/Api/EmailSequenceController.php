<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EmailEnrollmentResource;
use App\Http\Resources\EmailSequenceResource;
use App\Models\Activity;
use App\Models\EmailSequence;
use App\Models\EmailSequenceEnrollment;
use App\Models\EmailSequenceStep;
use App\Models\EmailTemplate;
use App\Models\Prospect;
use Illuminate\Http\Request;

class EmailSequenceController extends Controller
{
    public function index(Request $request)
    {
        $sequences = EmailSequence::query()->visibleTo($request->user())
            ->with(['steps.template', 'enrollments'])
            ->orderByDesc('created_at')
            ->get();

        return EmailSequenceResource::collection($sequences);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        $sequence = EmailSequence::create([...$data, 'user_id' => $request->user()->id]);

        return (new EmailSequenceResource($sequence->load('steps')))->response()->setStatusCode(201);
    }

    public function show(Request $request, EmailSequence $sequence)
    {
        $this->authorizeSequence($request, $sequence);

        return new EmailSequenceResource($sequence->load(['steps.template', 'enrollments.prospect']));
    }

    public function update(Request $request, EmailSequence $sequence)
    {
        $this->authorizeSequence($request, $sequence);

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $sequence->update($data);

        return new EmailSequenceResource($sequence->load('steps'));
    }

    public function destroy(Request $request, EmailSequence $sequence)
    {
        $this->authorizeSequence($request, $sequence);

        $sequence->delete();

        return response()->json(['message' => 'Sequence deleted.']);
    }

    public function storeStep(Request $request, EmailSequence $sequence)
    {
        $this->authorizeSequence($request, $sequence);

        $data = $request->validate([
            'delay_days' => ['required', 'integer', 'min:0', 'max:365'],
            'template_id' => ['nullable', 'integer', 'exists:email_templates,id'],
            'use_ai_generation' => ['nullable', 'boolean'],
            'tone' => ['nullable', 'in:'.implode(',', EmailTemplate::TONES)],
        ]);

        $step = $sequence->steps()->create([
            ...$data,
            'step_order' => ($sequence->steps()->max('step_order') ?? -1) + 1,
        ]);

        return response()->json(['data' => $step->load('template')], 201);
    }

    public function updateStep(Request $request, EmailSequence $sequence, EmailSequenceStep $step)
    {
        $this->authorizeSequence($request, $sequence);
        abort_if($step->sequence_id !== $sequence->id, 404);

        $data = $request->validate([
            'delay_days' => ['sometimes', 'integer', 'min:0', 'max:365'],
            'template_id' => ['nullable', 'integer', 'exists:email_templates,id'],
            'use_ai_generation' => ['nullable', 'boolean'],
            'tone' => ['nullable', 'in:'.implode(',', EmailTemplate::TONES)],
        ]);

        $step->update($data);

        return response()->json(['data' => $step->load('template')]);
    }

    public function destroyStep(Request $request, EmailSequence $sequence, EmailSequenceStep $step)
    {
        $this->authorizeSequence($request, $sequence);
        abort_if($step->sequence_id !== $sequence->id, 404);

        $step->delete();

        return response()->json(['message' => 'Step deleted.']);
    }

    public function enroll(Request $request, EmailSequence $sequence)
    {
        $this->authorizeSequence($request, $sequence);

        $data = $request->validate([
            'prospect_ids' => ['required', 'array', 'min:1'],
            'prospect_ids.*' => ['integer', 'exists:prospects,id'],
        ]);

        $prospects = Prospect::query()->visibleTo($request->user())->whereIn('id', $data['prospect_ids'])->get();
        $enrolled = 0;
        $skippedNoConsent = [];

        foreach ($prospects as $prospect) {
            if (! $prospect->gdpr_consent) {
                $skippedNoConsent[] = $prospect->full_name;

                continue;
            }

            $enrollment = EmailSequenceEnrollment::firstOrCreate(
                ['sequence_id' => $sequence->id, 'prospect_id' => $prospect->id],
                ['status' => 'active', 'current_step' => 0, 'enrolled_at' => now(), 'next_send_at' => now()]
            );

            if ($enrollment->wasRecentlyCreated) {
                $enrolled++;
            }
        }

        $message = "{$enrolled} prospect(s) enrolled.";

        if ($skippedNoConsent) {
            $message .= ' Skipped (no GDPR consent): '.implode(', ', $skippedNoConsent).'.';
        }

        return response()->json(['message' => $message, 'skipped_no_consent' => $skippedNoConsent]);
    }

    public function pauseEnrollment(Request $request, EmailSequenceEnrollment $enrollment)
    {
        $this->authorizeSequence($request, $enrollment->sequence);

        $enrollment->update(['status' => 'paused']);

        return new EmailEnrollmentResource($enrollment);
    }

    public function resumeEnrollment(Request $request, EmailSequenceEnrollment $enrollment)
    {
        $this->authorizeSequence($request, $enrollment->sequence);

        $enrollment->update(['status' => 'active', 'next_send_at' => now()]);

        return new EmailEnrollmentResource($enrollment);
    }

    /**
     * Manually mark an enrollment as replied. This stands in for the inbound-email
     * webhook a real ESP would fire; wiring that up needs a chosen provider + a
     * public endpoint, which is out of scope for local dev (see README notes).
     */
    public function markReplied(Request $request, EmailSequenceEnrollment $enrollment)
    {
        $this->authorizeSequence($request, $enrollment->sequence);

        $enrollment->update(['status' => 'replied', 'replied_at' => now()]);

        $prospect = $enrollment->prospect;
        $prospect->syncTagNames([...$prospect->tags()->pluck('name')->all(), 'Replied']);

        if (in_array($prospect->stage, ['lead', 'prospect'])) {
            $prospect->update(['stage' => 'negotiation']);
        }

        Activity::create([
            'prospect_id' => $prospect->id,
            'user_id' => $request->user()->id,
            'type' => 'email',
            'description' => 'Replied to outreach sequence "'.$enrollment->sequence->name.'".',
        ]);

        return new EmailEnrollmentResource($enrollment);
    }

    private function authorizeSequence(Request $request, EmailSequence $sequence): void
    {
        abort_unless(!$request->user()->isReadOnly() && ($request->user()->canViewAllData() || $sequence->user_id === $request->user()->id), 403);
    }
}
