<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * Generates demo prospects in a Moroccan business context, matching this
 * app's actual target market (see CompanyDealCampaignSeeder for the
 * matching company/deal data). All names/companies are fictional.
 *
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Prospect>
 */
class ProspectFactory extends Factory
{
    private const JOB_TITLES = [
        'Directeur Général', 'Directeur Technique', 'Directeur Marketing',
        'Responsable Commercial', 'Responsable Maintenance', 'Responsable Achats',
        'Directeur des Opérations', 'Directeur Industriel', 'Chef de Projet',
        'Responsable Production', 'Ingénieur Maintenance', 'Responsable Logistique',
        'Directeur Administratif et Financier', 'Responsable Qualité', 'Chargé d\'Affaires',
        'Responsable HSE', 'Directeur d\'Usine', 'Responsable Approvisionnement',
    ];

    private const INDUSTRIES = [
        'Maintenance Industrielle', 'Manufacturing', 'Textile', 'Agroalimentaire',
        'Mines & Phosphates', 'Automobile', 'Construction', 'Logistique',
        'Énergie', 'Aéronautique',
    ];

    private const COMPANY_ROOTS = [
        'Atlas Maintenance', 'Maghreb Steel Services', 'Cofimeta Industries',
        'Ynna Technique', 'Groupe Sahara Industries', 'Ocean Industries',
        'Atlantique Maintenance', 'Zenata Industrielle', 'Tassili Manufacturing',
        'Bahia Logistique', 'Nord Industries', 'Tanger Med Services',
        'Souss Industries', 'Rif Technique', 'Marrakech Industries',
        'Fès Manufacturing', 'Casa Industries Services', 'Oriental Mécanique',
        'Doukkala Agro Industries', 'Draa Énergie',
    ];

    private const COMPANY_SUFFIXES = ['SARL', 'Maroc', 'Group', 'Industries', 'Services', 'SA'];

    private const CITIES = [
        'Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir', 'Meknès',
        'Oujda', 'Kénitra', 'Tétouan', 'Salé', 'Mohammedia', 'El Jadida',
        'Béni Mellal', 'Nador',
    ];

    private const FIRST_NAMES = [
        'Youssef', 'Mehdi', 'Karim', 'Amine', 'Hicham', 'Rachid', 'Omar', 'Yassine',
        'Anas', 'Zakaria', 'Nabil', 'Khalid', 'Fatima', 'Nadia', 'Salma', 'Btissam',
        'Ghita', 'Imane', 'Sara', 'Meryem', 'Khadija', 'Hind', 'Zineb', 'Loubna',
    ];

    private const LAST_NAMES = [
        'Bennani', 'El Fassi', 'Tazi', 'Alaoui', 'Idrissi', 'Chraibi', 'Berrada',
        'Squalli', 'Benjelloun', 'Lahlou', 'Kettani', 'Sbai', 'Cherkaoui',
        'Ouazzani', 'Bennis', 'Zniber', 'Belkadi', 'Amrani', 'Benkirane', 'Filali',
    ];

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $firstName = fake()->randomElement(self::FIRST_NAMES);
        $lastName = fake()->randomElement(self::LAST_NAMES);
        $companyName = fake()->randomElement(self::COMPANY_ROOTS).' '.fake()->randomElement(self::COMPANY_SUFFIXES);
        $domain = Str::slug($companyName, '').'.ma';
        $stage = fake()->randomElement(['lead', 'lead', 'prospect', 'prospect', 'negotiation', 'inactive', 'client', 'lost']);

        return [
            'uuid' => (string) Str::uuid(),
            'user_id' => User::query()->inRandomOrder()->value('id') ?? User::factory(),
            'first_name' => $firstName,
            'last_name' => $lastName,
            'email' => Str::lower(Str::slug("{$firstName}.{$lastName}", '.'))."@{$domain}",
            'phone' => fake()->boolean(75) ? fake()->numerify('+2126########') : null,
            'job_title' => fake()->randomElement(self::JOB_TITLES),
            'company_name' => $companyName,
            'company_website' => "https://www.{$domain}",
            'linkedin_url' => 'https://www.linkedin.com/in/'.Str::slug("{$firstName} {$lastName}"),
            'source' => fake()->randomElement(['linkedin', 'linkedin', 'manual', 'web', 'import', 'referral']),
            'score' => $this->scoreForStage($stage),
            'stage' => $stage,
            'gdpr_consent' => fake()->boolean(70),
            'custom_attributes' => [
                'industry' => fake()->randomElement(self::INDUSTRIES),
                'company_size' => fake()->randomElement(['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']),
                'city' => fake()->randomElement(self::CITIES),
                'country' => 'Maroc',
            ],
        ];
    }

    private function scoreForStage(string $stage): int
    {
        return match ($stage) {
            'client' => fake()->numberBetween(80, 100),
            'negotiation' => fake()->numberBetween(60, 89),
            'prospect' => fake()->numberBetween(40, 75),
            'lead' => fake()->numberBetween(20, 65),
            'inactive' => fake()->numberBetween(5, 35),
            'lost' => fake()->numberBetween(10, 50),
            default => fake()->numberBetween(0, 100),
        };
    }
}
