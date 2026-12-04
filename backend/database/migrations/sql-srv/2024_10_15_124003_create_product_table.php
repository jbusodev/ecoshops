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
        Schema::create('Product', function (Blueprint $table) {
            $table->id('Product_ID')->startingValue(500);
            $table->string('Name');
            $table->text('Description')->nullable();
            $table->string('Unit', 50)->nullable();
            $table->boolean('Available');
            $table->string('Price', 50)->nullable();
            // Shop FK
            $table->unsignedBigInteger('Shop_ID');
            $table->foreign('Shop_ID')
                ->references('Shop_ID')
                ->on('Shop')->onDelete('cascade');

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
        Schema::dropIfExists('Product');
    }
};
