<?php

namespace App\Http\Requests;

use App\Models\Territory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class TerritoryStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('name') && is_string($this->input('name'))) {
            $this->merge([
                'name' => trim($this->input('name')),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:50', 'unique:territories,name'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Введите название территории.',
            'name.max' => 'Название не должно превышать 50 символов.',
            'name.unique' => 'Территория с таким названием уже существует.',
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if (Territory::count() >= Territory::MAX_TERRITORIES) {
                    $validator->errors()->add(
                        'name',
                        'Достигнут лимит территорий (' . Territory::MAX_TERRITORIES . ').'
                    );
                }
            },
        ];
    }
}
