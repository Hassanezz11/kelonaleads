<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EmailTemplateResource;
use App\Models\EmailTemplate;
use App\Models\Prospect;
use App\Services\EmailGenerationService;
use Illuminate\Http\Request;

class EmailTemplateController extends Controller
{
    public function index(Request $request)
    {
        $templates = EmailTemplate::query()->visibleTo($request->user())->orderByDesc('created_at')->get();

        return EmailTemplateResource::collection($templates);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'subject' => ['required', 'string', 'max:255'],
            'body_html' => ['required', 'string'],
            'tone' => ['nullable', 'in:'.implode(',', EmailTemplate::TONES)],
        ]);

        $template = EmailTemplate::create([...$data, 'user_id' => $request->user()->id]);

        return (new EmailTemplateResource($template))->response()->setStatusCode(201);
    }

    public function update(Request $request, EmailTemplate $template)
    {
        abort_unless(!$request->user()->isReadOnly() && ($request->user()->canViewAllData() || $template->user_id === $request->user()->id), 403);

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'subject' => ['sometimes', 'required', 'string', 'max:255'],
            'body_html' => ['sometimes', 'required', 'string'],
            'tone' => ['nullable', 'in:'.implode(',', EmailTemplate::TONES)],
        ]);

        $template->update($data);

        return new EmailTemplateResource($template);
    }

    public function destroy(Request $request, EmailTemplate $template)
    {
        abort_unless(!$request->user()->isReadOnly() && ($request->user()->canViewAllData() || $template->user_id === $request->user()->id), 403);

        $template->delete();

        return response()->json(['message' => 'Template deleted.']);
    }

    public function generateDraft(Request $request, EmailGenerationService $generator)
    {
        $data = $request->validate([
            'prospect_id' => ['required', 'integer', 'exists:prospects,id'],
            'tone' => ['nullable', 'in:'.implode(',', EmailTemplate::TONES)],
        ]);

        $prospect = Prospect::query()->visibleTo($request->user())->findOrFail($data['prospect_id']);

        $draft = $generator->generate($prospect, $data['tone'] ?? 'professional');

        return response()->json(['data' => $draft]);
    }
}
