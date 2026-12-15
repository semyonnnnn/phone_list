<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
///////////////////////////
use App\Models\Phone;

class VersionController extends Controller
{
    public function index()
    {
        $userId = Auth::id();
        $isDatabaseEmpty = Phone::doesntExist();

        return Inertia::render('versions/index', [
            'auth' => [
                'user_id' => $userId,
                'is_authenticated' => $userId !== null,
            ],
            'isDatabaseEmpty' => $isDatabaseEmpty,
        ]);
    }
}
