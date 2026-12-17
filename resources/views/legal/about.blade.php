@php
    $coinName = $coin['name'];
    $items = collect(config('site.game.items', []));
    $bots = collect(config('site.game.bots', []));
    $run = config('site.game.run', []);
    $rivalCount = $bots->count();
    $numberWords = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
    $rivalWord = $numberWords[$rivalCount] ?? (string) $rivalCount;
    $rivalNames = $bots->pluck('name')->values();
    $rivalList = $rivalNames->count() > 1
        ? $rivalNames->slice(0, -1)->implode(', ').' and '.$rivalNames->last()
        : $rivalNames->implode('');

    $priceOf = fn (array $item): int => (int) ($item['price'] ?? ($item['prices'][0] ?? 0));
    $hasFile = fn (string $path): bool => is_file(public_path(ltrim($path, '/')));
    $iconOf = fn (array $item): string => $item['type'] === 'skin'
        ? '/img/sprites/hero-'.$item['key'].'.webp'
        : '/img/icons/icon-'.$item['key'].'.webp';

    // Hangar examples: the first paid item of each type that has a picture.
    $examples = collect(['upgrade', 'weapon', 'perk', 'skin'])
        ->map(fn (string $type) => $items->first(
            fn (array $item) => $item['type'] === $type && $priceOf($item) > 0 && $hasFile($iconOf($item))
        ))
        ->filter()
        ->values();

    $typeCount = fn (string $type): int => $items->where('type', $type)->count();
    $typeNames = ['upgrade' => 'upgrade lines', 'weapon' => 'weapons', 'perk' => 'perks', 'skin' => 'skins'];
    $inventory = collect($typeNames)
        ->map(fn (string $label, string $type) => $typeCount($type) > 0 ? $typeCount($type).' '.$label : null)
        ->filter()
        ->values();
    $inventoryText = $inventory->count() > 1
        ? $inventory->slice(0, -1)->implode(', ').' and '.$inventory->last()
        : $inventory->implode('');

    $maxMinutes = isset($run['max_seconds']) ? intdiv((int) $run['max_seconds'], 60) : null;
    $livesNote = isset($run['max_extra_lives_per_run']) ? ' (you can use up to '.$run['max_extra_lives_per_run'].' per run)' : '';
    $lengthNote = $maxMinutes ? ', and none can go past '.$maxMinutes.' minutes' : '';

    $stormborn = [
        ['sprite' => 'enemy-mite', 'name' => 'Spark Mite', 'note' => 'from wave 1'],
        ['sprite' => 'enemy-driller', 'name' => 'Charger', 'note' => 'from wave 2'],
        ['sprite' => 'enemy-spitter', 'name' => 'Prism Spitter', 'note' => 'from wave 3'],
        ['sprite' => 'enemy-bulwark', 'name' => 'Geode Bulwark', 'note' => 'from wave 4'],
        ['sprite' => 'enemy-hive', 'name' => 'Storm Cluster', 'note' => 'from wave 6'],
        ['sprite' => 'enemy-overseer', 'name' => 'Leviathan', 'note' => 'every 5th wave'],
    ];
@endphp
<div class="about-page">

<figure class="about-lead">
<img src="/img/site-about.webp" alt="The {{ $siteName }} hangar: prospector drones parked between runs, with the storm outside the open gate" width="1600" height="900">
<figcaption>The hangar between runs. Everything you unlock is fitted here.</figcaption>
</figure>

<section class="about-block" aria-labelledby="about-game">
<div class="about-text">
<h2 id="about-game">What {{ $siteName }} is</h2>
<p>{{ $siteName }} is a top-down arena shooter for one player. It runs in your browser, so there is nothing to install.</p>
<p>It is set in a storm that never ends. Mining platforms float in the clouds, held up by the crystals inside them, and small prospector drones fly out to work them. Then the storm started to fight back. Crystal and lightning came together into creatures, the Stormborn, and they want the platforms back.</p>
<p>You fly one of the drones and hold a platform for as long as you can. {{ ucfirst($rivalWord) }} rival drones, {{ $rivalList }}, fly the same platform and chase the same score. They are flown by the game, and the leaderboard shows who held out best.</p>
</div>
<figure class="about-figure about-lineup">
<div class="about-lineup-hero">
<img src="/img/sprites/hero-prospector.webp" alt="" width="192" height="192" loading="lazy">
<span>Prospector, your drone</span>
</div>
<ul class="about-lineup-rivals">
@foreach($bots as $bot)
<li><img src="/img/sprites/{{ $bot['sprite'] ?? 'rival' }}.webp" alt="" width="96" height="96" loading="lazy"><span>{{ $bot['name'] }}</span></li>
@endforeach
</ul>
<figcaption>The line-up of a run: your drone and the {{ $rivalWord }} rivals.</figcaption>
</figure>
</section>

<section class="about-section" aria-labelledby="about-world">
<h2 id="about-world">The world and the seasons</h2>
<p>The game has its own story. A storm closed the sky over the whole planet, and people live on platforms above it, kept in the air by crystal shards. Prospectors fly small drones out to cut those shards from drifting rock. The story is told in six short chapters on the <a href="{{ route('lore') }}">Lore</a> page, with a field guide to every Stormborn.</p>
<p>Play is grouped into seasons. The current one is on the <a href="{{ route('seasons') }}">Seasons</a> page: a free reward track for every player, moved forward by <a href="{{ route('missions') }}">missions</a>. Lifetime goals with four ranks are on the <a href="{{ route('achievements') }}">Achievements</a> page. Season and achievement rewards have no money value and cannot be bought, sold or transferred.</p>
</section>

<section class="about-block about-block-flip" aria-labelledby="about-run">
<div class="about-text">
<h2 id="about-run">How a run goes</h2>
<ol class="about-steps">
<li><strong>Take off.</strong> Pick a weapon in the hangar and drop onto the platform together with {{ $rivalList }}.</li>
<li><strong>Hold the waves.</strong> The first wave is 12 Spark Mites. Every wave after it is bigger, and new Stormborn join as you go. Their hull and damage grow with each wave, and you get a 3-second break in between.</li>
<li><strong>Break the boss.</strong> Waves 5, 10, 15 and on bring a Leviathan. It has about eight times the hull of a Geode Bulwark, the toughest regular Stormborn.</li>
<li><strong>Score.</strong> Each Stormborn is worth points by type, from 10 for a Spark Mite to 500 for a Leviathan. A crystal pickup adds 5, and clearing a wave adds 100 times its number.</li>
<li><strong>Finish.</strong> The run ends when your hull breaks and no extra lives are left{{ $livesNote }}. Most runs take a few minutes{{ $lengthNote }}. Your best finished run goes on the leaderboard, and finished runs earn a capped amount of {{ $coinName }} per run and per day.</li>
</ol>
</div>
<figure class="about-figure">
<ul class="about-roster">
@foreach($stormborn as $enemy)
<li><img src="/img/sprites/{{ $enemy['sprite'] }}.webp" alt="" width="96" height="96" loading="lazy"><span>{{ $enemy['name'] }}</span><small>{{ $enemy['note'] }}</small></li>
@endforeach
</ul>
<figcaption>The Stormborn and the wave each one first shows up in.</figcaption>
</figure>
</section>

<section class="about-section" aria-labelledby="about-hangar">
<h2 id="about-hangar">The hangar</h2>
<p>Between runs you fit out your drone in the hangar. It has {{ $inventoryText }}. Every item has a fixed price in {{ $coinName }} and a fixed effect, and you see both before you buy. A few examples:</p>
<ul class="about-ledger">
@foreach($examples as $item)
<li>
<img src="{{ $iconOf($item) }}" alt="" width="48" height="48" loading="lazy">
<span class="about-ledger-name"><strong>{{ $item['title'] }}</strong> {{ $item['description'] }}</span>
<span class="about-ledger-price">@if($item['type'] === 'upgrade')from @endif{{ number_format($priceOf($item)) }} {{ $coinName }}@if($item['type'] === 'upgrade' && ! empty($item['prices'])), {{ count($item['prices']) }} levels @endif</span>
</li>
@endforeach
</ul>
<p>Upgrades are permanent. Weapons and perks unlock once and stay on your account. Skins change the look of the drone and nothing else. Your upgrade levels add up to a ship level, and set levels give a fixed reward.</p>
</section>

<section class="about-block" aria-labelledby="about-coin">
<div class="about-text">
<h2 id="about-coin">{{ $coinName }} and payment</h2>
<p>{{ $coinName }} are the virtual currency of the game. You buy them on this site, or earn a capped amount in finished runs, and you spend them in the hangar and nowhere else.</p>
<ul>
<li>You buy them with a one-time card payment ({{ implode(' or ', $paymentMethods) }}). It is never a subscription.</li>
<li>Prices are in {{ $currency['code'] }}. {{ $currency['taxes_note'] }}. Packages are listed in the <a href="{{ $links['delivery'] }}">Payment & Delivery Policy</a>.</li>
<li>{{ $coinName }} have no money value. They cannot be cashed out, exchanged for money or transferred to another player.</li>
<li>There are no loot boxes, spins, bets or other random rewards.</li>
<li>The charge shows on your card statement as {{ $descriptor }}.</li>
</ul>
<p>The full rules are in the <a href="{{ $links['terms'] }}">Terms & Conditions</a> and the <a href="{{ $links['refund'] }}">Refund & Cancellation Policy</a>. Accounts and purchases are for people aged {{ $minAge }} and over.</p>
</div>
<figure class="about-figure about-coin">
<img src="/img/icons/icon-coin.webp" alt="" width="128" height="128" loading="lazy">
<figcaption>One {{ $coin['singular'] }}. Fixed prices in the hangar, no random rewards.</figcaption>
</figure>
</section>

<section class="about-section" aria-labelledby="about-company">
<h2 id="about-company">Who makes the game</h2>
<p>{{ $siteName }} is developed and operated by {{ $company['name'] }}, {{ $company['address'] }}. Questions about the game, your account or a payment go to <a href="mailto:{{ $support['email'] }}">{{ $support['email'] }}</a>. We answer within {{ $support['reply_within'] }}.</p>
<div class="about-columns">
<div>
<h3>Company details</h3>
<ul>
<li><strong>Company name:</strong> {{ $company['name'] }}</li>
<li><strong>Registration number:</strong> {{ $company['number'] }}</li>
<li><strong>Registered address:</strong> {{ $company['address'] }}</li>
<li><strong>Country of registration:</strong> {{ $company['country'] }}</li>
@if($company['vat'])
<li><strong>VAT number:</strong> {{ $company['vat'] }}</li>
@endif
</ul>
</div>
<div>
<h3>Contact</h3>
<ul>
<li><strong>Email:</strong> <a href="mailto:{{ $support['email'] }}">{{ $support['email'] }}</a></li>
<li><strong>Hours:</strong> {{ $support['hours'] }}</li>
<li><strong>We reply within:</strong> {{ $support['reply_within'] }}</li>
<li><strong>Contact page:</strong> <a href="{{ $links['contact'] }}">{{ $links['contact'] }}</a></li>
</ul>
</div>
</div>
</section>

<section class="about-section" aria-labelledby="about-plans">
<h2 id="about-plans">What we are working on</h2>
<p>These are plans, not promises. Each one comes out when it is ready and tested, and some may change on the way.</p>
<ul class="about-plans">
<li><strong>New platforms.</strong> More floating mines with their own layout and weather, so the arena is not always the same place.</li>
<li><strong>New Stormborn.</strong> Enemy types that change how a wave plays, not only how many hits it takes.</li>
<li><strong>New seasons.</strong> Two more seasons are planned, each with its own reward track. The <a href="{{ route('seasons') }}">Seasons</a> page lists them, without dates.</li>
</ul>
</section>

<section class="about-section" aria-labelledby="about-legal">
<h2 id="about-legal">Legal information</h2>
<ul>
<li><a href="{{ $links['terms'] }}">Terms & Conditions</a></li>
<li><a href="{{ $links['privacy'] }}">Privacy Policy</a></li>
<li><a href="{{ $links['cookies'] }}">Cookie Policy</a></li>
<li><a href="{{ $links['refund'] }}">Refund & Cancellation Policy</a></li>
<li><a href="{{ $links['delivery'] }}">Payment & Delivery Policy</a></li>
</ul>
</section>

</div>
