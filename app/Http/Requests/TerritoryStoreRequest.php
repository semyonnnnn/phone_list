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
        $merged = [];

        if ($this->has('name') && is_string($this->input('name'))) {
            $merged['name'] = trim($this->input('name'));
        }

        if ($this->has('code_name') && is_string($this->input('code_name'))) {
            $merged['code_name'] = mb_strtoupper(trim($this->input('code_name')));
        }

        if (!empty($merged)) {
            $this->merge($merged);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:30', 'unique:territories,name'],
            'code_name' => ['required', 'string', 'max:5', 'unique:territories,code_name'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Введите название территории.',
            'name.max' => 'Название не должно превышать 30 символов.',
            'name.unique' => 'Территория с таким названием уже существует.',
            'code_name.required' => 'Введите короткий код территории.',
            'code_name.max' => 'Код территории не должен превышать 5 символов.',
            'code_name.unique' => 'Территория с таким кодом уже существует.',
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
