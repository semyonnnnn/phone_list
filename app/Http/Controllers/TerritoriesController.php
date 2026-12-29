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
        $territory = Territory::findOrFail($id);
        $name = $territory->name;
        $territory->delete();

        return back()->with('success', "Территория '{$name}' удалена!");
    }

    public function store(TerritoryStoreRequest $request)
    {
        $validated = $request->validated();

        Territory::create([
            'name' => $validated['name'],
            'code_name' => $validated['code_name'],
            'sort_order' => (Territory::max('sort_order') ?? 0) + 1,
        ]);

        return back()->with('success', "Территория '{$validated['name']}' создана!");
    }

    public function update(TerritoryUpdateRequest $request)
    {
        $rows = $request->validated('territories');

        DB::transaction(function () use ($rows) {
            foreach ($rows as $row) {
                Territory::whereKey($row['id'])->update([
                    'name' => $row['name'],
                    'code_name' => $row['code_name'],
                    'sort_order' => $row['sort_order'],
                ]);
            }
        });

        return back()->with('success', 'Территории обновлены!');
    }
}
