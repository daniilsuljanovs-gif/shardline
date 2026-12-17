<!DOCTYPE html>
<html lang="en" class="dark">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="site-name" content="{{ config('site.name') }}">
        <meta name="description" content="{{ config('site.name') }}: {{ config('site.tagline') }}" data-inertia="description">

        <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
        <link rel="icon" href="/favicon-512.png" type="image/png" sizes="512x512">
        <link rel="apple-touch-icon" href="/favicon-180.png">
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="{{ config('site.name') }}">
        <meta property="og:title" content="{{ config('site.name') }}: {{ config('site.tagline') }}">
        <meta property="og:image" content="{{ url('/img/og.jpg') }}">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta name="twitter:card" content="summary_large_image">

        @php
            // Home page: the hero poster (LCP element) is in the server HTML, so it paints before
            // the app script runs; home-hero.tsx moves this very node into the hero.
            $heroBoot = $page['component'] === 'welcome' ? ($page['props']['hero'] ?? null) : null;
            $heroBoot = ($heroBoot['poster'] ?? null) ? $heroBoot : null;
        @endphp
        @if ($heroBoot)
            @php($mobileSet = $heroBoot['poster_mobile_avif'] ?? $heroBoot['poster_mobile_webp'] ?? null)
            @php($mobileQuery = '(max-width: 767px) and (orientation: portrait)')
            @if ($mobileSet)
                <link rel="preload" as="image" fetchpriority="high" media="{{ $mobileQuery }}"
                    imagesrcset="{{ $mobileSet }}" imagesizes="100vw"
                    type="image/{{ ($heroBoot['poster_mobile_avif'] ?? null) ? 'avif' : 'webp' }}">
            @endif
            <link rel="preload" as="image" href="{{ $heroBoot['poster'] }}" fetchpriority="high"
                @if ($mobileSet) media="not all and {{ $mobileQuery }}" @endif
                @if ($heroBoot['poster_avif']) imagesrcset="{{ $heroBoot['poster_avif'] }}" imagesizes="100vw" type="image/avif"
                @elseif ($heroBoot['poster_webp']) imagesrcset="{{ $heroBoot['poster_webp'] }}" imagesizes="100vw" type="image/webp" @endif>
            <style>
                .hero-boot { position: absolute; inset-inline: 0; top: 4rem; height: max(34rem, calc(100svh - 4rem)); overflow: hidden; }
                .hero-poster-img { object-position: 50% 50%; }
                @media (min-width: 768px) { .hero-poster-img { object-position: 62% 50%; } }
            </style>
        @endif

        @fonts

        @viteReactRefresh
        @if ($heroBoot && ! Vite::isRunningHot())
            {{-- Home page: paint the server HTML (hero poster) first, then start the app, so the
                 app script never competes with the LCP picture. The app starts on the frame after
                 the poster is decoded and painted; a timeout covers background tabs. --}}
            @vite(['resources/css/app.css'])
            <script type="module">
                let started = false;
                const start = () => {
                    if (started) return;
                    started = true;
                    import(@js(Vite::asset('resources/js/app.tsx')));
                    import(@js(Vite::asset("resources/js/pages/{$page['component']}.tsx")));
                };
                // two frames: the one that paints the decoded poster, then the next one
                const afterPaint = () =>
                    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(start, 0)));
                const poster = document.querySelector('#hero-boot img');
                if (poster) {
                    poster.decode().then(afterPaint, start);
                } else {
                    afterPaint();
                }
                setTimeout(start, 3000);
            </script>
        @else
            @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @endif
        <x-inertia::head>
            <title>{{ config('site.name') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        @if ($heroBoot)
            <div id="hero-boot" class="hero-boot">
                @include('partials.hero-poster', ['hero' => $heroBoot])
            </div>
        @endif
        <x-inertia::app />
    </body>
</html>
