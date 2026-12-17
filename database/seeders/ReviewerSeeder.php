<?php

namespace Database\Seeders;

use App\Models\Consent;
use App\Models\User;
use App\Services\ConsentRecorder;
use App\Support\Site;
use Illuminate\Database\Seeder;

/**
 * Test account for the acquirer's reviewer: complete profile, can go straight to checkout.
 * Email and password come from site.config.php (reviewer).
 */
class ReviewerSeeder extends Seeder
{
    public function run(): void
    {
        if (blank(config('site.reviewer.password'))) {
            $this->command?->warn('REVIEWER_PASSWORD is not set in .env: reviewer account not created.');

            return;
        }

        $user = User::query()->updateOrCreate(
            ['email' => config('site.reviewer.email')],
            [
                'password' => config('site.reviewer.password'),
                'first_name' => 'Review',
                'last_name' => 'Account',
                'phone' => '+442071234567',
                'birth_date' => '1990-01-15',
                'address_line' => '1 Test Street, Apartment 2',
                'city' => 'London',
                'country' => 'GB',
                'postal_code' => 'SW1A 1AA',
            ],
        );
        $user->forceFill(['email_verified_at' => now()])->save();

        if (! $user->consents()->where('type', Consent::REGISTRATION)->exists()) {
            $user->consents()->create([
                'type' => Consent::REGISTRATION,
                'documents' => Site::documentVersions(),
                'statements' => [ConsentRecorder::registrationStatement()],
                'ip' => '127.0.0.1',
                'user_agent' => 'seeder',
                'accepted_at' => now(),
            ]);
        }
    }
}
