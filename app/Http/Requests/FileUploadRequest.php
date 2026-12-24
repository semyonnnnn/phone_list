<?php

namespace App\Http\Requests;

use App\Models\Territory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FileUploadRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'file' => [
                'required',
                'file',
                'mimes:xlsx,xls',
                'mimetypes:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel',
                'max:10240',
            ],
            'territory' => ['required', 'integer', Rule::exists('territories', 'id')],
        ];
    }

    public function messages(): array
    {
        $names = Territory::ordered()->pluck('name')->all();

        return [
            'file.required' => 'Пожалуйста, выберите файл для загрузки.',
            'file.file' => 'Загруженный объект должен быть действительным файлом.',
            'file.mimes' => 'Файл должен быть таблицей Excel в формате .xlsx или .xls.',
            'file.mimetypes' => 'Файл должен быть таблицей Excel в формате .xlsx или .xls.',
            'file.max' => 'Размер файла не должен превышать 10 МБ.',

            'territory.required' => 'Указание территории обязательно.',
            'territory.integer' => 'Идентификатор территории должен быть числом.',
            'territory.exists' => 'Выбрана несуществующая территория. Доступны: ' . implode(', ', $names) . '.',
        ];
    }
}
