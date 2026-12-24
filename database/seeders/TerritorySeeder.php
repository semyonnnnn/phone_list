<?php

namespace Database\Seeders;

use App\Models\Territory;
use Illuminate\Database\Seeder;

class TerritorySeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            ['name' => 'ЕКБ', 'sort_order' => 1],
            ['name' => 'КРГ', 'sort_order' => 2],
        ];

        foreach ($defaults as $item) {
            Territory::updateOrCreate(
                [
                    'name'             => $item['name'],
                    'sort_order'       => $item['sort_order'],
                ]
            );
        }
    }
}
