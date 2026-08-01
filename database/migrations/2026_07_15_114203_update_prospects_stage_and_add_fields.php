<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const OLD_TO_NEW = [
        'new' => 'lead',
        'contacted' => 'prospect',
        'qualified' => 'negotiation',
        'unqualified' => 'inactive',
        'converted' => 'client',
        'lost' => 'lost',
    ];

    private const NEW_TO_OLD = [
        'lead' => 'new',
        'prospect' => 'contacted',
        'negotiation' => 'qualified',
        'client' => 'converted',
        'lost' => 'lost',
        'inactive' => 'unqualified',
    ];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('prospects', function (Blueprint $table) {
            $table->string('linkedin_url')->nullable()->after('company_website');
        });

        DB::statement("ALTER TABLE prospects MODIFY COLUMN source ENUM('linkedin','manual','web','import','referral','other','scraped') NOT NULL DEFAULT 'manual'");

        // Widen the column so both old and new enum values are valid while remapping.
        DB::statement("ALTER TABLE prospects MODIFY COLUMN stage VARCHAR(20) NOT NULL DEFAULT 'new'");

        foreach (self::OLD_TO_NEW as $old => $new) {
            DB::table('prospects')->where('stage', $old)->update(['stage' => $new]);
        }

        DB::statement("ALTER TABLE prospects MODIFY COLUMN stage ENUM('lead','prospect','negotiation','client','lost','inactive') NOT NULL DEFAULT 'lead'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("ALTER TABLE prospects MODIFY COLUMN stage VARCHAR(20) NOT NULL DEFAULT 'lead'");

        foreach (self::NEW_TO_OLD as $new => $old) {
            DB::table('prospects')->where('stage', $new)->update(['stage' => $old]);
        }

        DB::statement("ALTER TABLE prospects MODIFY COLUMN stage ENUM('new','contacted','qualified','unqualified','converted','lost') NOT NULL DEFAULT 'new'");

        DB::table('prospects')->where('source', 'scraped')->update(['source' => 'other']);
        DB::statement("ALTER TABLE prospects MODIFY COLUMN source ENUM('linkedin','manual','web','import','referral','other') NOT NULL DEFAULT 'manual'");

        Schema::table('prospects', function (Blueprint $table) {
            $table->dropColumn('linkedin_url');
        });
    }
};
