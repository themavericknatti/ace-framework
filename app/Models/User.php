<?php

namespace App\Models;

use Ace\Model;

class User extends Model
{
    protected array $fillable = ['name', 'email', 'password'];

    protected array $hidden = ['password', 'remember_token'];

    public static function tableName(): string
    {
        return 'users';
    }

    public function primaryKey(): string
    {
        return 'id';
    }

    public function rules(): array
    {
        return [
            'name' => 'required',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:8',
        ];
    }

    public function save(): bool
    {
        if (isset($this->attributes['password'])) {
            if (!password_get_info($this->attributes['password'])['algo']) {
                $this->attributes['password'] = password_hash($this->attributes['password'], PASSWORD_DEFAULT);
            }
        }

        return parent::save();
    }
}
