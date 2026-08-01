<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EmailSendResource;
use App\Models\EmailSend;
use App\Models\EmailTemplate;
use App\Models\Prospect;
use App\Services\EmailDispatchService;
use App\Services\EmailGenerationService;
use Illuminate\Http\Request;

class EmailSendController extends Controller
{
    public function index(Request $request)
    {
        $query = EmailSend::query()->visibleTo($request->user())
            ->withCount('clicks')
            ->with('prospect');

        if ($request->filled('prospect_id')) {
            $query->where('prospect_id', $request->integer('prospect_id'));
        }

        $sends = $query->orderByDesc('created_at')->paginate($request->integer('per_page', 25));

        return EmailSendResource::collection($sends);
    }

    public function stats(Request $request)
    {
        $base = EmailSend::query()->visibleTo($request->user());

        return response()->json([
            'sent' => (clone $base)->where('status', 'sent')->count(),
            'opened' => (clone $base)->whereNotNull('opened_at')->count(),
            'clicked' => (clone $base)->whereNotNull('first_clicked_at')->count(),
            'replied' => (clone $base)->whereNotNull('replied_at')->count(),
            'failed' => (clone $base)->where('status', 'failed')->count(),
            'blocked_consent' => (clone $base)->where('status', 'blocked_consent')->count(),
        ]);
    }

    public function store(Request $request, EmailDispatchService $dispatcher, EmailGenerationService $generator)
    {
        $data = $request->validate([
            'prospect_id' => ['required', 'integer', 'exists:prospects,id'],
            'template_id' => ['nullable', 'integer', 'exists:email_templates,id'],
            'subject' => ['nullable', 'string', 'max:255'],
            'body_html' => ['nullable', 'string'],
            'tone' => ['nullable', 'in:'.implode(',', EmailTemplate::TONES)],
        ]);

        $prospect = Prospect::query()->visibleTo($request->user())->findOrFail($data['prospect_id']);

        if (! empty($data['template_id'])) {
            $template = EmailTemplate::query()->visibleTo($request->user())->findOrFail($data['template_id']);
            $subject = $template->subject;
            $body = $template->body_html;
        } elseif (! empty($data['subject']) && ! empty($data['body_html'])) {
            $subject = $data['subject'];
            $body = $data['body_html'];
        } else {
            $draft = $generator->generate($prospect, $data['tone'] ?? 'professional');
            $subject = $draft['subject'];
            $body = $draft['body'];
        }

        $send = $dispatcher->send($prospect, $request->user(), $subject, $body, $data['template_id'] ?? null);

        if ($send->status === 'blocked_consent') {
            return response()->json([
                'message' => "{$prospect->full_name} has not given GDPR consent, so no email was sent.",
                'data' => new EmailSendResource($send->load('prospect')),
            ], 422);
        }

        return (new EmailSendResource($send->load('prospect')))->response()->setStatusCode(201);
    }
}
