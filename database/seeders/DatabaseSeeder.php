<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::factory()->create([
            'name' => 'Админ',
            'email' => 'ekat@stat.com',
            'password' => 'Ekaterinburg.66.ghUTNpI.48&&@3'
        ]);

        User::factory()->create([
            'name' => 'root',
            'email' => 'root@root.com',
            'password' => 'Ekaterinburg.66.ghUTRNpIOoo.00tt&&@73234ert#$$'
        ]);

        $this->call(TerritorySeeder::class);
    }
}
