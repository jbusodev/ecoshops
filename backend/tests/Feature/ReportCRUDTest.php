<?php

namespace Tests\Feature;

use App\Models\Shop;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class ReportCRUDTest extends TestCase
{

    use DatabaseTransactions, WithFaker;

    /**
     * Test visitor creating product for unclaimed shop.
     *
     * @return void
     */
    public function test_visitor_cant_create_report()
    {
        // Create a user
        $user = User::factory()->create();
        $shop = Shop::factory()->create();
        // Test adding a report to unclaimed shop
        $response = $this->actingAs($user)->postJson("/api/shops/{$shop->id}/report", [
            'reason' => 'fake',
            'comment' => "C'est vraiment très faux",
            'sent_by' => $user->id,
            'shop_id' => $shop->id
        ]);
        $response->assertStatus(403);
        $this->assertDatabaseMissing('reports', ['reason' => 'fake', 'sent_by' => $user->id]);
    }

    /**
     * Test verified user creating product for unclaimed shop.
     *
     * @return void
     */
    public function test_verified_user_can_create_report()
    {
        // Create a user
        $user = User::factory()->verified()->create();
        $shop = Shop::factory()->create();
        // Test adding a report to unclaimed shop
        $response = $this->actingAs($user)->postJson("/api/shops/{$shop->id}/report", [
            'reason' => 'fake',
            'comment' => "C'est vraiment très faux",
            'shop_id' => $shop->id
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('reports', ['reason' => 'fake', 'sent_by' => $user->id]);
    }
}
