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
            $table->string('territory');
            $table->unsignedInteger('version_number');
            $table->string('file_name');
            $table->string('comment')->nullable();
            $table->unsignedInteger('records_count')->default(0);
            $table->unsignedInteger('departments_count')->default(0);
            $table->boolean('is_active')->default(false);
            $table->timestamps();

            // Guarantees ekb can only have ONE v1, v2, v3... while krg can independently have its own v1, v2, v3!
            $table->unique(['territory', 'version_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('versions');
    }
};
