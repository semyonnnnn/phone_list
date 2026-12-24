<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('territory_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('version_number');
            $table->boolean('is_manual')->default(false);
            $table->foreignId('parent_version_id')
                ->nullable()
                ->constrained('versions')
                ->cascadeOnDelete();
            $table->string('file_name');
            $table->string('comment')->nullable();
            $table->unsignedInteger('records_count')->default(0);
            $table->unsignedInteger('departments_count')->default(0);
            $table->boolean('is_active')->default(false);
            $table->timestamp('last_update')->nullable();
            $table->timestamps();

            $table->unique(['territory_id', 'version_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('versions');
    }
};
