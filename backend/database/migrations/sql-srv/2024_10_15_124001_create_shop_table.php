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
        Schema::create('Shop', function (Blueprint $table) {
            $table->id('Shop_ID');
            $table->string('Name');
            $table->text('Description')->nullable();
            $table->boolean('Status');
            $table->timestamp('CreationDate');
            $table->timestamp('Modified');
            $table->string('Address');
            $table->point('Coordinates');
            $table->string('State', 255);
            $table->string('City', 255);
            $table->string('Zip', 10);
            $table->string('Country', 255);
            $table->string('OpeningTime', 255)->nullable();
            $table->string('Label')->nullable();
            $table->string('Phone', 100)->nullable();
            $table->string('Website')->nullable();

            // Shop Type FK
            $table->unsignedBigInteger('ShopType_ID')->nullable();
            $table->foreign('ShopType_ID')
                ->references('ShopType_ID')
                ->on('ShopType')->onDelete('cascade');

            // User FK
            $table->unsignedBigInteger('CreatedBy')->nullable();
            $table->foreign('CreatedBy')
                ->references('User_ID')
                ->on('User')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('Shop');
    }
};
