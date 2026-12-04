<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('User', function (Blueprint $table) {
            $table->id('User_ID')->startingValue(200);
            $table->string('Lastname', 255);
            $table->string('Firstname', 255);
            $table->string('Email', 255)->unique();
            $table->string('Password');
            $table->string('Phone', 100)->nullable();
            $table->boolean('IsEmailValidated')->default(0);
            $table->boolean('IsPhoneValidated')->default(0);
            $table->string('Politness', 50);
            $table->string('Company', 255)->nullable();
            $table->string('Address')->nullable();
            $table->string('State', 255)->nullable();
            $table->string('Country', 255)->nullable();
            $table->string('Zip', 10)->nullable();
            $table->string('City', 255)->nullable();
            $table->string('CodeForEmail', 255)->nullable();
            $table->string('CodeForPhone', 255)->nullable();
            $table->rememberToken();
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
        Schema::dropIfExists('User');
    }
};
