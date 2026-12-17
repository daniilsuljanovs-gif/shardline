<?php

use App\Http\Controllers\Account\AccountController;
use App\Http\Controllers\Auth\RegisterStepController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\Game\GameController;
use App\Http\Controllers\Game\WorldController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\PaymentController;
use App\Services\Game\GameService;
use App\Services\Game\WorldContent;
use App\Support\Site;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Route;

Route::get('/', fn (GameService $game) => inertia('welcome', Site::shopVisibleFor(request()->user()) ? [
    'packages' => Site::packages(),
    'customAmount' => PageController::customAmountProps(),
    'bots' => Site::get('game.bots'),
    'ladder' => Site::get('game.ladder'),
    'leaderboard' => $game->leaderboard(request()->user(), 10),
    'catalog' => collect(Site::get('game.items'))
        ->map(fn (array $item) => [
            'key' => $item['key'],
            'type' => $item['type'],
            'title' => $item['title'],
            'description' => $item['description'],
            'price' => $item['price'] ?? $item['prices'][0],
            'color' => $item['color'] ?? null,
        ])->values(),
    'hero' => Site::hero(),
    'faq' => Site::get('faq', []),
    'season' => app(WorldContent::class)->season(request()->user()),
    'showcase' => PageController::homeShowcase(),
] : [
    'packages' => [],
    'customAmount' => null,
    'bots' => Site::get('game.bots'),
    'ladder' => Site::get('game.ladder'),
    'leaderboard' => $game->leaderboard(null, 10),
    'catalog' => [],
    'hero' => Site::hero(),
    'faq' => Site::get('faq', []),
    'season' => app(WorldContent::class)->season(request()->user()),
    'showcase' => PageController::homeShowcase(),
]))->name('home');

// Public pages
Route::get('shop', [PageController::class, 'shop'])->middleware('guest.allowed:shop.guest_visible')->name('shop');
Route::get('about', [PageController::class, 'about'])->name('about');
Route::get('contact', [PageController::class, 'contact'])->name('contact');
Route::post('contact', [PageController::class, 'sendContact'])->middleware('throttle:5,10')->name('contact.send');
Route::get('legal/{slug}', [PageController::class, 'legal'])
    ->whereIn('slug', array_keys(Site::legalPages()))
    ->name('legal');

// Game world pages, open to everyone (task 07)
Route::controller(WorldController::class)->group(function () {
    Route::get('lore', 'lore')->name('lore');
    Route::get('seasons', 'seasons')->name('seasons');
    Route::get('missions', 'missions')->name('missions');
    Route::get('achievements', 'achievements')->name('achievements');
    Route::get('sitemap.xml', 'sitemap')->name('sitemap');
    Route::get('robots.txt', 'robots')->name('robots');
});

// Game: guests are sent to the login page unless game.guest_demo is on
Route::get('play', [GameController::class, 'play'])->middleware('guest.allowed:game.guest_demo')->name('play');
Route::get('api/game/leaderboard', [GameController::class, 'leaderboard'])->name('game.leaderboard');

Route::middleware(['auth', 'throttle:120,1'])->prefix('api/game')->name('game.')->controller(GameController::class)->group(function () {
    Route::get('state', 'state')->name('state');
    Route::post('purchase', 'purchase')->name('purchase');
    Route::post('equip', 'equip')->name('equip');
    Route::post('runs', 'startRun')->name('runs.start');
    Route::post('runs/{run}/life', 'useLife')->name('runs.life');
    Route::post('runs/{run}/finish', 'finishRun')->name('runs.finish');
});

// Registration steps (server-side check of each step)
Route::post('register/step/{step}', RegisterStepController::class)
    ->middleware(['guest', 'throttle:30,1'])
    ->whereNumber('step')
    ->name('register.step');

// Provider notifications
Route::post('payment/webhook/{driver}', [PaymentController::class, 'webhook'])
    ->withoutMiddleware([ValidateCsrfToken::class])
    ->name('payment.webhook');

Route::middleware('auth')->group(function () {
    Route::get('checkout', [CheckoutController::class, 'show'])->name('checkout');
    Route::post('checkout', [CheckoutController::class, 'store'])->middleware('throttle:10,1')->name('checkout.store');

    Route::get('payment/demo/{order}', [PaymentController::class, 'demoShow'])->middleware('signed')->name('payment.demo.show');
    Route::post('payment/demo/{order}', [PaymentController::class, 'demoComplete'])->middleware('signed')->name('payment.demo.complete');
    Route::get('payment/result/{order}', [PaymentController::class, 'result'])->name('payment.result');

    Route::prefix('account')->name('account.')->controller(AccountController::class)->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('profile', 'profile')->name('profile');
        Route::patch('profile', 'updateProfile')->name('profile.update');
        Route::get('password', 'password')->name('password');
        Route::put('password', 'updatePassword')->middleware('throttle:6,1')->name('password.update');
        Route::get('payments', 'payments')->name('payments');
        Route::get('wallet', 'wallet')->name('wallet');
        Route::get('invoices/{invoice}', 'invoice')->name('invoice');
        Route::get('close', 'close')->name('close');
        Route::delete('close', 'destroy')->name('destroy');
    });
});
