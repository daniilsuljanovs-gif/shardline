<?php

use App\Mail\ContactMessageMail;
use App\Support\Site;
use Illuminate\Support\Facades\Mail;

test('public pages open', function (string $url) {
    $this->get($url)->assertOk();
})->with(['/', '/about', '/contact', '/login', '/register', '/forgot-password',
    '/legal/terms', '/legal/privacy', '/legal/cookies', '/legal/refund', '/legal/delivery']);

test('legal pages use values from the site config', function () {
    $html = $this->get('/legal/terms')->viewData('page')['props']['html'];

    expect($html)->toContain(config('site.company.name'))
        ->not->toContain('Statement descriptor')
        ->toContain('Belarus')
        ->not->toContain('lorem');
});

test('the payment and delivery page names the card statement descriptor', function () {
    $html = $this->get('/legal/delivery')->viewData('page')['props']['html'];

    expect($html)->toContain(config('site.descriptor'));
});

test('site config is shared with every page', function () {
    $this->get('/about')->assertInertia(fn ($page) => $page
        ->where('site.company.name', config('site.company.name'))
        ->has('site.legal_pages', count(Site::legalPages())));
});

test('contact form stores and sends the message', function () {
    Mail::fake();

    $this->post(route('contact.send'), [
        'name' => 'Anna', 'email' => 'anna@example.com', 'subject' => 'Question', 'message' => 'How do I top up my balance?',
    ])->assertSessionHasNoErrors();

    $this->assertDatabaseHas('contact_messages', ['email' => 'anna@example.com']);
    Mail::assertSent(ContactMessageMail::class);
});

test('unknown legal page is 404', function () {
    $this->get('/legal/unknown')->assertNotFound();
});
