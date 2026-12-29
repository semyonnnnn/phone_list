<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('departments', function (Blueprint $table) {
            $table->id();

            $table->string('name')->collation('utf8mb4_unicode_ci');
            $table->foreignId('territory_id')->constrained()->cascadeOnDelete();
            $table->foreignId('version_id')->constrained()->cascadeOnDelete();
            $table->boolean('is_deleted')->default(false);

            $table->timestamps();

            $table->unique(['version_id', 'name', 'territory_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('departments');
    }
};
