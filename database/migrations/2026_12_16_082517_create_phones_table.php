<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('phones', function (Blueprint $table) {
            $table->id();

            $table->string('person')->collation('utf8mb4_unicode_ci');
            $table->string('extension')->nullable();
            $table->string('phone');
            $table->string('file_id')->nullable()->index();
            $table->string('cabinet')->nullable();
            $table->string('position')->nullable();
            $table->string('comment')->nullable();
            $table->string('ip')->nullable();
            $table->boolean('isBoss')->default(false);
            $table->boolean('isMiniBoss')->default(false);
            $table->foreignId('department_id')->constrained()->cascadeOnDelete();
            $table->foreignId('version_id')->constrained()->cascadeOnDelete();
            $table->boolean('is_deleted')->default(false);
            $table->timestamps();

            // Only keep the new unique index—no dropUnique() needed when creating a brand-new table!
            $table->unique(['version_id', 'phone', 'extension']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('phones');
    }
};
