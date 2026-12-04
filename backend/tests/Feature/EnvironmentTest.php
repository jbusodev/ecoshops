<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class EnvironmentTest extends TestCase
{
    /**
     * Test that the application is running in the testing environment
     */
    public function test_application_is_in_testing_environment()
    {
        $this->assertEquals(
            'testing',
            app()->environment(),
            'Application is not running in testing environment'
        );
    }

    /**
     * Test database connection for the testing environment
     */
    public function test_testing_database_connection()
    {
        // Explicitly set the default connection to testing in the configuration
        Config::set('database.default', 'testing');

        // Verify the current database connection
        $connection = Config::get('database.default');
        $this->assertEquals(
            'testing',
            $connection,
            'Database connection is not set to testing'
        );

        // Attempt to connect to the database
        try {
            $testConnection = DB::connection('testing');
            $pdo = $testConnection->getPdo();
            $this->assertNotNull($pdo, 'Could not establish PDO connection to testing database');
        } catch (\Exception $e) {
            $this->fail('Could not connect to the testing database: ' . $e->getMessage());
        }

        // Optional: Check specific database details
        $database = Config::get('database.connections.testing.database');
        $this->assertNotEmpty($database, 'Testing database name is not configured');

        // Print out database details for debugging
        fwrite(STDERR, print_r([
            'Environment' => app()->environment(),
            'DB Connection' => $connection,
            'DB Database' => $database
        ], true));
    }
}
