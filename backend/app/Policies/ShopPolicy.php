<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Shop;

class ShopPolicy
{
    /**
     * Shop Update policies
     * 
     * @return boolean
     */

    public function create(User $user, Shop $shop)
    {
        // Check if the authenticated user is the owner of the shop
        return $user->id === $shop->user_id || ($shop->user_id === null);
    }

    public function update(User $user, Shop $shop)
    {
        // Check if the authenticated user is the owner of the shop
        return $user->id === $shop->user_id || ($shop->user_id === null);
    }

    public function delete(User $user, Shop $shop)
    {
        // Check if the authenticated user is the owner of the shop
        return $user->id === $shop->user_id;
    }

    public function delete_product(User $user, Shop $shop)
    {
        return $user->id === $shop->user_id || ($shop->user_id === null);
    }

    public function report(User $user, Shop $shop)
    {
        // add new permissions as needed.
        return $user->hasVerifiedEmail();
    }

    public function claim(User $user, Shop $shop)
    {
        // Check if the user is verified and shop not already claimed
        return $user->hasVerifiedEmail() && ($shop->user_id === null);
    }

    public function unclaim(User $user, Shop $shop)
    {
        // Check if the user is verified and shop owner
        return $user->hasVerifiedEmail() && ($shop->user_id === $user->id);
    }
}
