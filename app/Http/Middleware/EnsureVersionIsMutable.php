<?php

namespace App\Http\Middleware;

use App\Models\Department;
use App\Models\Phone;
use App\Models\Version;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureVersionIsMutable
{
    public function handle(Request $request, Closure $next): Response
    {
        $versions = $this->resolveTargetVersions($request);

        foreach ($versions as $version) {
            if ($version && ! $version->is_manual) {
                return back()->with('error', 'Нельзя изменять файловую версию. Сначала создайте копию для редактирования.');
            }
        }

        return $next($request);
    }

    /**
     * Find the exact Version(s) affected by the incoming write request.
     *
     * @return \Illuminate\Support\Collection<int, Version>
     */
    private function resolveTargetVersions(Request $request)
    {
        $routeName = $request->route()?->getName();

        return match ($routeName) {
            // 1. Bulk page save: check all versions of the phones being updated
            'phones.update' => Version::whereIn(
                'id',
                Phone::whereIn(
                    'id',
                    collect($request->input('departments', []))
                        ->pluck('phones')
                        ->flatten(1)
                        ->pluck('id')
                        ->filter()
                )->distinct()->pluck('version_id')
            )->get(),

            // 2. Adding a phone to a department
            'phones.store' => Version::whereIn(
                'id',
                Department::where('id', $request->input('department_id'))->pluck('version_id')
            )->get(),

            // 3. Deleting a single phone
            'phones.destroy' => Version::whereIn(
                'id',
                Phone::where('id', $request->route('id'))->pluck('version_id')
            )->get(),

            // 4. Creating a new department in a territory's active version
            'departments.store' => Version::where('territory_id', $request->integer('territory_id'))
                ->where('is_active', true)
                ->get(),


            // 5. Deleting a department
            'departments.destroy' => Version::whereIn(
                'id',
                Department::where('id', $request->route('id'))->pluck('version_id')
            )->get(),

            default => collect(),
        };
    }
}
