<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TerritoryUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (!is_array($this->input('territories'))) {
            return;
        }

        $this->merge([
            'territories' => array_map(function ($item) {
                if (!is_array($item)) {
                    return $item;
                }

                if (isset($item['name']) && is_string($item['name'])) {
                    $item['name'] = trim($item['name']);
                }

                if (isset($item['code_name']) && is_string($item['code_name'])) {
                    $item['code_name'] = mb_strtoupper(trim($item['code_name']));
                }

                return $item;
            }, $this->input('territories')),
        ]);
    }

    public function rules(): array
    {
        return [
            'territories' => ['required', 'array', 'min:1'],
            'territories.*.id' => ['required', 'integer', 'exists:territories,id'],
            'territories.*.name' => ['required', 'string', 'max:30', 'distinct:strict'],
            'territories.*.code_name' => ['required', 'string', 'max:5', 'distinct:strict'],
            'territories.*.sort_order' => ['required', 'integer', 'min:1'],
        ];
    }

    public function messages(): array
    {
        return [
            'territories.*.name.required' => 'Название территории не может быть пустым.',
            'territories.*.name.max' => 'Название не должно превышать 30 символов.',
            'territories.*.name.distinct' => 'Названия территорий не должны повторяться.',
            'territories.*.code_name.required' => 'Код территории не может быть пустым.',
            'territories.*.code_name.max' => 'Код территории не должен превышать 5 символов.',
            'territories.*.code_name.distinct' => 'Коды территорий не должны повторяться.',
        ];
    }
}
