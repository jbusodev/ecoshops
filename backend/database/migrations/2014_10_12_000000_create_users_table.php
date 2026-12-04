<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateUsersTable extends Migration
{
    /**
     * The database connection that should be used by the migration.
     *
     * @var string
     */
    protected $connection = 'mysql';
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id()->startingValue(200);
            $table->string('politeness', 50);
            $table->string('lastname', 255);
            $table->string('firstname', 255);
            $table->string('email', 255)->unique();
            $table->string('password');
            $table->string('company', 255)->nullable();
            $table->string('address')->nullable();
            $table->string('state', 255)->nullable();
            $table->string('country', 255)->nullable();
            $table->string('zip', 10)->nullable();
            $table->string('city', 255)->nullable();
            $table->string('phone', 100)->nullable();
            $table->string('email_token')->nullable();
            $table->string('phone_token')->nullable();
            $table->rememberToken(); // for frontend cookie
            $table->string('email_verified_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('users');
    }
}
