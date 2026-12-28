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
                if (is_array($item) && isset($item['name']) && is_string($item['name'])) {
                    $item['name'] = trim($item['name']);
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
            'territories.*.name' => ['required', 'string', 'max:50', 'distinct:strict'],
            'territories.*.sort_order' => ['required', 'integer', 'min:1'],
        ];
    }

    public function messages(): array
    {
        return [
            'territories.*.name.required' => 'Название территории не может быть пустым.',
            'territories.*.name.max' => 'Название не должно превышать 50 символов.',
            'territories.*.name.distinct' => 'Названия территорий не должны повторяться.',
        ];
    }
}
