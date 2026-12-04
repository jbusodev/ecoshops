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
        Schema::create('Image', function (Blueprint $table) {
            $table->id('Image_ID');
            $table->binary('Image');
            $table->string('ContentType');
            // Shop FK
            $table->unsignedBigInteger('Shop_ID')->nullable();
            $table->foreign('Shop_ID')
                ->references('Shop_ID')
                ->on('Shop')->onDelete('cascade');
            // ShopCategory
            $table->unsignedBigInteger('ShopCategory_ID')->nullable();
            $table->foreign('ShopCategory_ID')
                ->references('ShopCategory_ID')
                ->on('ShopCategory')->onDelete('cascade');
            // Product ID
            $table->unsignedBigInteger('Product_ID')->nullable();
            $table->foreign('Product_ID')
                ->references('Product_ID')
                ->on('Product')->onDelete('cascade');
            $table->integer('ImageNumber')->default(0);
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('Image');
    }
};
