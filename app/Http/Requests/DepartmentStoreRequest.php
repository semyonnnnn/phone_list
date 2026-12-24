<?php

namespace App\Http\Requests;

use App\Models\Version;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DepartmentStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $territoryId = $this->integer('territory_id');
        $activeVersionId = Version::where('territory_id', $territoryId)
            ->where('is_active', true)
            ->value('id');

        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('departments', 'name')->where(
                    fn($query) => $query
                        ->where('territory_id', $territoryId)
                        ->where('version_id', $activeVersionId)
                ),
            ],
            'territory_id' => [
                'required',
                'integer',
                Rule::exists('territories', 'id'),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Укажите название отдела.',
            'name.string'   => 'Название отдела должно быть текстовым значением.',
            'name.max'      => 'Название отдела не должно превышать 255 символов.',
            'name.unique'   => 'Отдел с таким названием уже существует на выбранной территории.',

            'territory_id.required' => 'Указание территории обязательно.',
            'territory_id.integer'  => 'Идентификатор территории должен быть числом.',
            'territory_id.exists'   => 'Выбранная территория не найдена.',
        ];
    }
}
