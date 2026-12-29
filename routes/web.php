<?php

use Illuminate\Support\Facades\Route;
//////////////////////////////////////////
use App\Http\Controllers\PhoneController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\VersionController;
use App\Http\Controllers\TrashController;
use App\Http\Controllers\TerritoriesController;

// Publicly accessible main view
Route::get('/', [PhoneController::class, 'index'])->name('phones.index');

// Dedicated Login Routes
Route::middleware(['guest'])->group(function () {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store']);
});

Route::get('/files/download', [FileController::class, 'download'])->name('files.download');

Route::middleware(['auth'])->group(function () {
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');

    Route::middleware(['mutable.version'])->group(function () {
        Route::put('/phones', [PhoneController::class, 'update'])->name('phones.update');
        Route::post('/phones', [PhoneController::class, 'store'])->name('phones.store');
        Route::delete('/phones/{id}', [PhoneController::class, 'destroy'])->name('phones.destroy');

        Route::post('/department/update', [DepartmentController::class, 'update'])->name('department.update');
        Route::post('/departments/create', [DepartmentController::class, 'store'])->name('departments.store');
        Route::delete('/departments/{id}', [DepartmentController::class, 'destroy'])->name('departments.destroy');
    });

    // File Management Routes (both POST, protected by auth)
    Route::post('/files/upload', [FileController::class, 'upload'])->name('files.upload');

    Route::get('/versions', [VersionController::class, 'index'])->name('versions.index');
    Route::patch('/versions', [VersionController::class, 'update'])->name('versions.update');
    Route::delete('/versions/{id}', [VersionController::class, 'destroy'])->name('versions.destroy');
    Route::post('/versions/{version}/restore', [VersionController::class, 'restore'])->name('versions.restore');
    Route::post('/versions/{version}/fork', [VersionController::class, 'fork'])->name('versions.fork');

    Route::delete('/territories/{id}', [TerritoriesController::class, 'destroy'])->name('territories.destroy');
    Route::post('/territories', [TerritoriesController::class, 'store'])->name('territories.store');
    Route::patch('/territories', [TerritoriesController::class, 'update'])->name('territories.update');

    Route::get('/trash', [TrashController::class, 'index'])->name('trash.index');
    Route::post('/trash/phones/{id}/restore', [TrashController::class, 'restorePhone'])->name('trash.phones.restore');
    Route::post('/trash/departments/{id}/restore', [TrashController::class, 'restoreDepartment'])->name('trash.departments.restore');
    Route::delete('/trash/phones/{id}', [TrashController::class, 'destroyPhone'])->name('trash.phones.destroy');
    Route::delete('/trash/departments/{id}', [TrashController::class, 'destroyDepartment'])->name('trash.departments.destroy');
    Route::delete('/trash/empty', [TrashController::class, 'empty'])->name('trash.empty');
});
