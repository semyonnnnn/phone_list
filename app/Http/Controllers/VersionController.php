<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
///////////////////////////
use App\Models\Phone;


class VersionController extends Controller
{
    /**
     * Display the main view with paginated phone records, search, and auth data.
     */
    public function index()
    {
        $userId = Auth::id();

        return Inertia::render('versions/index', [
            'auth' => [
                'user_id' => $userId,
                'is_authenticated' => $userId !== null,
            ],
        ]);
    }
}
