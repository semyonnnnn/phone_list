<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Http;
use Illuminate\Http\Request;
use RuntimeException;
////////////////////////////////
use App\Models\Phone;
use App\Services\PhoneService;
use App\Http\Requests\FileUploadRequest;

class FileController extends Controller
{
    public function upload(FileUploadRequest $r, PhoneService $service)
    {
        try {
            $service->upload($r->file('file'), $r->territory);
        } catch (RuntimeException $e) {
            // Same JSON response as before, so frontend behavior doesn't change.
            return response()->json([
                'message' => 'Не удалось связаться с Python-сервером.',
                'error' => $e->getMessage(),
            ], 500);
        }

        return redirect()->back()->with('success', 'Файл успешно обработан и база данных синхронизирована.');
    }

    public function download(PhoneService $s)
    {
        $phones = $s->getExport();

        if ($phones->isEmpty()) {
            return redirect('/');
        }

        $response = Http::timeout(30)->post('http://python:5000/files/download', [
            'phones' => $phones->toArray(),
        ]);

        if (! $response->successful()) {
            $errorDetail = $response->json('detail') ?? $response->body();
            throw new \Exception("Python generation failed: " . $errorDetail);
        }

        return response()->streamDownload(function () use ($response) {
            echo $response->body();
        }, 'phone_directory.docx', [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ]);
    }
}
