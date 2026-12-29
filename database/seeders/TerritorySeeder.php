<?php

namespace Database\Seeders;

use App\Models\Territory;
use Illuminate\Database\Seeder;

class TerritorySeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            ['name' => 'Екатеринбург', 'code_name' => 'ЕКБ', 'sort_order' => 1],
            ['name' => 'Курган',       'code_name' => 'КРГ', 'sort_order' => 2],
        ];

        foreach ($defaults as $item) {
            Territory::updateOrCreate(
                ['code_name' => $item['code_name']],
                [
                    'name'       => $item['name'],
                    'sort_order' => $item['sort_order'],
                ]
            );
        }
    }
}
