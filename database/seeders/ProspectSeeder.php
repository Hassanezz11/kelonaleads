<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\Prospect;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class ProspectSeeder extends Seeder
{
    private const ACTIVITY_TYPES = [
        'note' => 'Added a note after reviewing company profile.',
        'email' => 'Sent an introductory email.',
        'call' => 'Placed an outbound call.',
        'stage_change' => 'Moved prospect to a new stage.',
        'import' => 'Prospect imported into the system.',
    ];

    private const TAG_POOL = ['Hot Lead', 'Decision Maker', 'Enterprise', 'SMB', 'Trade Show', 'Newsletter', 'Champion'];

    /**
     * Run the database seeds.
     */
    /**
     * Demo prospects are only ever attached to these two seeded demo
     * accounts — never a random existing user — so this stays safe to
     * re-run on an environment that also has real registered accounts.
     */
    private const DEMO_EMAILS = ['admin@example.com', 'commercial@example.com'];

    public function run(): void
    {
        $demoUserIds = User::whereIn('email', self::DEMO_EMAILS)->pluck('id');

        if ($demoUserIds->isEmpty()) {
            return;
        }

        $now = Carbon::now();

        Prospect::factory()
            ->count(65)
            ->state(fn () => ['user_id' => $demoUserIds->random()])
            ->create()
            ->each(function (Prospect $prospect) use ($now) {
                // Spread creation dates over the last 45 days for a realistic lead velocity trend.
                $createdAt = $now->copy()->subDays(fake()->numberBetween(0, 45))->subHours(fake()->numberBetween(0, 23));
                $prospect->timestamps = false;
                $prospect->forceFill(['created_at' => $createdAt, 'updated_at' => $createdAt])->saveQuietly();

                $hoursAvailable = $createdAt->diffInHours($now);

                if ($hoursAvailable < 1) {
                    return;
                }

                $activityCount = fake()->numberBetween(0, 3);
                $types = array_keys(self::ACTIVITY_TYPES);

                for ($i = 0; $i < $activityCount; $i++) {
                    $type = fake()->randomElement($types);
                    $activityAt = $createdAt->copy()->addHours(fake()->numberBetween(1, $hoursAvailable));

                    Activity::query()->create([
                        'prospect_id' => $prospect->id,
                        'user_id' => $prospect->user_id,
                        'type' => $type,
                        'description' => self::ACTIVITY_TYPES[$type],
                        'created_at' => $activityAt,
                        'updated_at' => $activityAt,
                    ]);
                }

                if (fake()->boolean(60)) {
                    $prospect->syncTagNames(fake()->randomElements(self::TAG_POOL, fake()->numberBetween(1, 3)));
                }
            });
    }
}
