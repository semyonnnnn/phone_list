<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
/////////////////////////////
use App\Models\Territory;
use App\Http\Requests\TerritoryStoreRequest;
use App\Http\Requests\TerritoryUpdateRequest;

class TerritoriesController extends Controller
{
    public function destroy(int $id)
    {
        $territory = Territory::find($id);
        $territory->delete();

        return back()->with('success', "Территория '$territory->name' удалена!");
    }

    public function store(TerritoryStoreRequest $request)
    {
        $name = $request->validated('name');

        Territory::create([
            'name' => $name,
            'sort_order' => (Territory::max('sort_order') ?? 0) + 1,
        ]);

        return back()->with('success', "Версия '$name' создана!");
    }

    public function update(TerritoryUpdateRequest $request)
    {
        $rows = $request->validated('territories');

        DB::transaction(function () use ($rows) {
            foreach ($rows as $row) {
                Territory::whereKey($row['id'])->update([
                    'name' => $row['name'],
                    'sort_order' => $row['sort_order'],
                ]);
            }
        });

        return back()->with('success', 'Территории обновлены!');
    }
}
