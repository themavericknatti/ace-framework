<?php

namespace App\Models;

use Ace\Model;
use Ace\Schema\Blueprint;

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

    public static function defineSchema(Blueprint $table): void
    {
        $table->id();
        $table->string('name');
        $table->string('email')->unique();
        $table->string('phone', 30)->nullable();
        $table->string('password');
        $table->enum('status', ['active', 'suspended'])->nullable()->default('active');
        $table->timestamp('created_at')->nullable()->useCurrent();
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
