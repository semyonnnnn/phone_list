<?php

namespace App\Http\Requests;

use App\Models\Territory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PhoneIndexRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Protected by the 'auth' middleware group in routes
    }

    protected function prepareForValidation(): void
    {
        if (! $this->filled('territory')) {
            $this->merge(['territory' => 'all']);
        }
    }

    public function rules(): array
    {
        $territoryIds = Territory::pluck('id')->map(fn($id) => (string) $id)->all();

        return [
            'territory'  => ['required', 'string', Rule::in([...$territoryIds, 'all'])],
            'department' => ['nullable', 'string', 'max:255'],
            'search'     => ['nullable', 'string', 'max:255'],
        ];
    }


    public function messages(): array
    {
        return [
            'territory.required' => 'Территория обязательна.',
            'territory.in'       => 'Недопустимая территория.',
            'department.max'     => 'Название отдела не должно превышать 255 символов.',
            'search.max'         => 'Поисковый запрос не должен превышать 255 символов.',
        ];
    }
}
