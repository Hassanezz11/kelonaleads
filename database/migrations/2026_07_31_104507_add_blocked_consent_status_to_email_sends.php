<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Adds a 'blocked_consent' status so EmailDispatchService can record —
 * instead of silently sending — an attempt to email a prospect whose
 * gdpr_consent is false. Raw SQL: no doctrine/dbal installed for
 * Blueprint::change() on an existing enum column.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE email_sends MODIFY COLUMN status ENUM('queued','sent','failed','blocked_consent') NOT NULL DEFAULT 'queued'");
    }

    public function down(): void
    {
        DB::table('email_sends')->where('status', 'blocked_consent')->update(['status' => 'failed']);
        DB::statement("ALTER TABLE email_sends MODIFY COLUMN status ENUM('queued','sent','failed') NOT NULL DEFAULT 'queued'");
    }
};
