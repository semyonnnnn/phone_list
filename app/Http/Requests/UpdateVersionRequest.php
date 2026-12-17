<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateVersionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Protected by 'auth' middleware in routes
    }

    public function rules(): array
    {
        return [
            'comments'   => ['required', 'array'],
            'comments.*' => ['nullable', 'string', 'min:3', 'max:255'],
        ];
    }

    /**
     * Also verify that every array key in `comments` is a valid existing `versions.id`!
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function ($validator) {
            $comments = $this->input('comments', []);

            if (!is_array($comments) || $comments === []) {
                return;
            }

            $ids = array_keys($comments);

            foreach ($ids as $id) {
                if (!is_int($id) && !ctype_digit((string) $id)) {
                    $validator->errors()->add('comments', 'Некорректный идентификатор версии.');
                    return;
                }
            }

            $existingCount = \App\Models\Version::whereIn('id', $ids)->count();

            if ($existingCount !== count($ids)) {
                $validator->errors()->add('comments', 'Одна или несколько версий не найдены в базе данных.');
            }
        });
    }

    public function messages(): array
    {
        return [
            'comments.required'   => 'Данные примечаний отсутствуют.',
            'comments.array'      => 'Некорректный формат данных примечаний.',
            'comments.*.string'   => 'Примечание должно быть строкой.',
            'comments.*.min'      => 'Примечание должно содержать минимум :min символа.',
            'comments.*.max'      => 'Примечание не должно превышать :max символов.',
        ];
    }
}
