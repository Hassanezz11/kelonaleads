<?php

namespace App\Services;

use App\Models\Prospect;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Generates a personalized outreach email for a single prospect.
 *
 * Provider order: local Ollama (free, if reachable) → deterministic template
 * stub. A real Anthropic call is not wired yet — see buildPrompt() for the
 * prompt it would use (model "claude-opus-4-8" per team default) if you want
 * to add that path later.
 */
class EmailGenerationService
{
    private const TONE_OPENERS = [
        'professional' => 'I hope this note finds you well.',
        'casual' => 'Hope you\'re having a good week!',
        'formal' => 'I trust this message reaches you at a convenient time.',
        'persuasive' => 'I\'ll keep this brief because your time is valuable.',
    ];

    public function __construct(private readonly EmailPersonalizationService $personalization)
    {
    }

    /**
     * @return array{subject: string, body: string}
     */
    public function generate(Prospect $prospect, string $tone = 'professional'): array
    {
        $tone = in_array($tone, ['professional', 'casual', 'formal', 'persuasive']) ? $tone : 'professional';

        $draft = $this->generateViaOllama($prospect, $tone);

        return $draft ?? $this->stubDraft($prospect, $tone);
    }

    public function buildPrompt(Prospect $prospect, string $tone): string
    {
        $company = $prospect->company_name ?? $prospect->company?->name ?? 'their company';

        return sprintf(
            "Write a short, %s cold outreach email to %s, %s at %s. ".
            'One clear call to action. No generic filler. Return a subject line and a body.',
            $tone,
            $prospect->full_name,
            $prospect->job_title ?? 'a decision maker',
            $company
        );
    }

    /**
     * @return array{subject: string, body: string}|null
     */
    private function generateViaOllama(Prospect $prospect, string $tone): ?array
    {
        $url = config('services.ollama.url');
        $model = config('services.ollama.model');

        $prompt = $this->buildPrompt($prospect, $tone).
            ' Respond with ONLY a JSON object shaped exactly like '.
            '{"subject": "...", "body": "..."} — body may contain simple <p> HTML tags, no markdown, no commentary outside the JSON.';

        try {
            $response = Http::timeout(25)->post("{$url}/api/generate", [
                'model' => $model,
                'prompt' => $prompt,
                'format' => 'json',
                'stream' => false,
            ]);

            if (! $response->successful()) {
                return null;
            }

            $payload = json_decode($response->json('response') ?? '', true);

            if (! is_array($payload) || empty($payload['subject']) || empty($payload['body'])) {
                return null;
            }

            return [
                'subject' => $this->personalization->render((string) $payload['subject'], $prospect),
                'body' => $this->personalization->render((string) $payload['body'], $prospect),
            ];
        } catch (\Throwable $e) {
            Log::warning('Ollama email generation failed, falling back to template.', ['error' => $e->getMessage()]);

            return null;
        }
    }

    /**
     * @return array{subject: string, body: string}
     */
    private function stubDraft(Prospect $prospect, string $tone): array
    {
        $opener = self::TONE_OPENERS[$tone];

        $subject = "Quick question about {{company}}'s pipeline";

        $body = <<<HTML
        <p>Hi {{first_name}},</p>
        <p>{$opener}</p>
        <p>I noticed {{company}} and wanted to reach out — we help teams like yours qualify and prioritize
        leads faster. Given your role as {{job_title}}, I thought this might be relevant.</p>
        <p>Would you be open to a quick 15-minute call this week?</p>
        <p>Best,<br>{$this->senderPlaceholder()}</p>
        HTML;

        return [
            'subject' => $this->personalization->render($subject, $prospect),
            'body' => $this->personalization->render($body, $prospect),
        ];
    }

    private function senderPlaceholder(): string
    {
        return auth()->user()?->name ?? 'The Team';
    }
}
