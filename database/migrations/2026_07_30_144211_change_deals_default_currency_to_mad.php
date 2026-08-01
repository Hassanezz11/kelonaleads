<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The app targets the Moroccan market — deals default to MAD (Dirham)
 * instead of USD. Existing rows still showing the old default ('USD') are
 * backfilled too, since none of them were a deliberate currency choice by a
 * user (no currency picker existed until now). Raw SQL is used for the
 * ALTER since this project doesn't have doctrine/dbal installed, which
 * Blueprint::change() requires.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE deals MODIFY currency VARCHAR(3) NOT NULL DEFAULT 'MAD'");
        DB::table('deals')->where('currency', 'USD')->update(['currency' => 'MAD']);
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE deals MODIFY currency VARCHAR(3) NOT NULL DEFAULT 'USD'");
    }
};
