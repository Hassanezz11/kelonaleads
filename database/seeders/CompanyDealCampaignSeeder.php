<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\Deal;
use App\Models\DealStageHistory;
use App\Models\EmailSend;
use App\Models\EmailSequence;
use App\Models\EmailSequenceEnrollment;
use App\Models\EmailTemplate;
use App\Models\Pipeline;
use App\Models\Prospect;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class CompanyDealCampaignSeeder extends Seeder
{
    private const DEFAULT_STAGES = [
        ['name' => 'Prospect', 'win_probability' => 10, 'color' => 'blue'],
        ['name' => 'Devis', 'win_probability' => 35, 'color' => 'amber'],
        ['name' => 'Négociation', 'win_probability' => 60, 'color' => 'amber'],
        ['name' => 'Gagnée', 'win_probability' => 100, 'color' => 'green', 'is_won' => true],
        ['name' => 'Perdue', 'win_probability' => 0, 'color' => 'red', 'is_lost' => true],
    ];

    private const TEMPLATES = [
        [
            'name' => 'Cold Intro — Professional',
            'subject' => 'Quick question about {{company}}',
            'tone' => 'professional',
            'body' => "<p>Hi {{first_name}},</p><p>I hope this note finds you well. I noticed {{company}} and thought our platform could help your team qualify leads faster.</p><p>Open to a quick call this week?</p><p>Best,<br>{{nom}}</p>",
        ],
        [
            'name' => 'Follow-up — Casual',
            'subject' => 'Following up, {{first_name}}',
            'tone' => 'casual',
            'body' => "<p>Hey {{first_name}},</p><p>Just circling back on my last note — still worth a quick chat about {{company}}'s pipeline?</p><p>Cheers</p>",
        ],
        [
            'name' => 'Final Nudge — Persuasive',
            'subject' => "Last check-in, {{first_name}}",
            'tone' => 'persuasive',
            'body' => "<p>Hi {{first_name}},</p><p>I'll keep this short — teams like {{company}} typically see results within the first month. Worth 15 minutes?</p>",
        ],
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = Carbon::now();

        // Scoped to the seeded demo accounts only — never all users, so this stays
        // safe to re-run on an environment that also has real registered accounts.
        $demoUsers = User::whereIn('email', ['admin@example.com', 'commercial@example.com'])->get();

        foreach ($demoUsers as $user) {
            $prospects = Prospect::where('user_id', $user->id)->get();

            if ($prospects->isEmpty()) {
                continue;
            }

            $companies = $this->seedCompanies($user, $prospects);
            $prospects = Prospect::where('user_id', $user->id)->get();
            $pipeline = $this->seedPipeline($user);
            $this->seedDeals($user, $pipeline, $companies, $prospects, $now);
            $this->seedCampaigns($user, $prospects, $now);
        }
    }

    private function seedCompanies(User $user, $prospects): \Illuminate\Support\Collection
    {
        $sectors = [
            'Maintenance Industrielle', 'Manufacturing', 'Textile', 'Agroalimentaire',
            'Mines & Phosphates', 'Automobile', 'Construction', 'Logistique', 'Énergie', 'Aéronautique',
        ];
        $grouped = $prospects->groupBy('company_name')->take(12);

        $companies = $grouped->map(function ($group, $companyName) use ($user, $sectors) {
            if (blank($companyName)) {
                return null;
            }

            $sample = $group->first();
            $domain = Str::of($companyName)->slug('')->toString().'.ma';

            $company = Company::create([
                'uuid' => (string) Str::uuid(),
                'user_id' => $user->id,
                'name' => $companyName,
                'website' => "https://www.{$domain}",
                'sector' => fake()->randomElement($sectors),
                'size' => fake()->randomElement(Company::SIZES),
                'city' => $sample->custom_attributes['city'] ?? 'Casablanca',
                'country' => $sample->custom_attributes['country'] ?? 'Maroc',
                'linkedin_url' => 'https://www.linkedin.com/company/'.Str::slug($companyName),
            ]);

            Prospect::where('user_id', $user->id)
                ->where('company_name', $companyName)
                ->update(['company_id' => $company->id]);

            return $company;
        })->filter()->values();

        return $companies;
    }

    private function seedPipeline(User $user): Pipeline
    {
        $pipeline = Pipeline::create([
            'user_id' => $user->id,
            'name' => 'Sales Pipeline',
            'is_default' => true,
        ]);

        foreach (self::DEFAULT_STAGES as $position => $stage) {
            $pipeline->stages()->create([...$stage, 'position' => $position]);
        }

        return $pipeline->load('stages');
    }

    private function seedDeals(User $user, Pipeline $pipeline, $companies, $prospects, Carbon $now): void
    {
        if ($companies->isEmpty()) {
            return;
        }

        $stages = $pipeline->stages;

        for ($i = 0; $i < 22; $i++) {
            $company = $companies->random();
            $prospect = $prospects->firstWhere('company_id', $company->id) ?? $prospects->random();
            $stage = $stages->random();
            $createdAt = $now->copy()->subDays(fake()->numberBetween(1, 60));
            $lastActivity = fake()->boolean(70)
                ? $createdAt->copy()->addDays(fake()->numberBetween(0, 10))
                : $createdAt->copy()->subDays(fake()->numberBetween(15, 30));

            $deal = Deal::create([
                'uuid' => (string) Str::uuid(),
                'user_id' => $user->id,
                'pipeline_id' => $pipeline->id,
                'stage_id' => $stage->id,
                'prospect_id' => $prospect->id,
                'company_id' => $company->id,
                'title' => "{$company->name} — ".fake()->randomElement(['Nouveau contrat', 'Extension', 'Renouvellement', 'Montée en gamme']),
                'amount' => fake()->numberBetween(20000, 600000),
                'currency' => 'MAD',
                'expected_close_date' => $now->copy()->addDays(fake()->numberBetween(5, 90)),
                'status' => $stage->is_won ? 'won' : ($stage->is_lost ? 'lost' : 'open'),
                'closed_at' => ($stage->is_won || $stage->is_lost) ? $createdAt->copy()->addDays(5) : null,
            ]);

            $deal->timestamps = false;
            $deal->forceFill(['created_at' => $createdAt, 'updated_at' => $lastActivity, 'last_activity_at' => $lastActivity])->saveQuietly();

            DealStageHistory::create([
                'deal_id' => $deal->id,
                'from_stage_id' => null,
                'to_stage_id' => $stage->id,
                'amount' => $deal->amount,
                'user_id' => $user->id,
            ]);
        }
    }

    private function seedCampaigns(User $user, $prospects, Carbon $now): void
    {
        $templates = collect(self::TEMPLATES)->map(fn ($t) => EmailTemplate::create([
            'user_id' => $user->id,
            'name' => $t['name'],
            'subject' => $t['subject'],
            'body_html' => $t['body'],
            'tone' => $t['tone'],
        ]));

        $sequence = EmailSequence::create([
            'user_id' => $user->id,
            'name' => 'New Lead Outreach',
            'is_active' => true,
        ]);

        $sequence->steps()->create(['step_order' => 0, 'delay_days' => 0, 'template_id' => $templates[0]->id]);
        $sequence->steps()->create(['step_order' => 1, 'delay_days' => 3, 'template_id' => $templates[1]->id]);
        $sequence->steps()->create(['step_order' => 2, 'delay_days' => 7, 'use_ai_generation' => true, 'tone' => 'persuasive']);

        $enrolledProspects = $prospects->random(min(10, $prospects->count()));

        foreach ($enrolledProspects as $index => $prospect) {
            $status = fake()->randomElement(['active', 'active', 'completed', 'replied']);
            $enrolledAt = $now->copy()->subDays(fake()->numberBetween(1, 20));

            $enrollment = EmailSequenceEnrollment::create([
                'sequence_id' => $sequence->id,
                'prospect_id' => $prospect->id,
                'status' => $status,
                'current_step' => $status === 'active' ? fake()->numberBetween(0, 1) : 2,
                'enrolled_at' => $enrolledAt,
                'next_send_at' => $status === 'active' ? $now->copy()->addDays(fake()->numberBetween(1, 5)) : null,
                'completed_at' => $status === 'completed' ? $enrolledAt->copy()->addDays(10) : null,
                'replied_at' => $status === 'replied' ? $enrolledAt->copy()->addDays(4) : null,
            ]);

            $sendAt = $enrolledAt->copy()->addHours(2);
            $opened = fake()->boolean(60);
            $clicked = $opened && fake()->boolean(40);

            EmailSend::create([
                'tracking_token' => (string) Str::uuid(),
                'user_id' => $user->id,
                'enrollment_id' => $enrollment->id,
                'prospect_id' => $prospect->id,
                'template_id' => $templates[0]->id,
                'subject' => $templates[0]->subject,
                'body_html' => $templates[0]->body_html,
                'status' => 'sent',
                'sent_at' => $sendAt,
                'opened_at' => $opened ? $sendAt->copy()->addHours(3) : null,
                'first_clicked_at' => $clicked ? $sendAt->copy()->addHours(4) : null,
                'replied_at' => $status === 'replied' ? $enrollment->replied_at : null,
            ]);
        }
    }
}
