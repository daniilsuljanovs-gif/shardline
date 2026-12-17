{{-- Hero poster (LCP element of the home page). Same markup as HeroPicture in home-hero.tsx.
     Phones in portrait get a tall crop around the floating mine, everything else the wide picture. --}}
<picture>
    @if ($hero['poster_mobile_avif'] ?? null)
        <source type="image/avif" media="(max-width: 767px) and (orientation: portrait)" srcset="{{ $hero['poster_mobile_avif'] }}" sizes="100vw">
    @endif
    @if ($hero['poster_mobile_webp'] ?? null)
        <source type="image/webp" media="(max-width: 767px) and (orientation: portrait)" srcset="{{ $hero['poster_mobile_webp'] }}" sizes="100vw">
    @endif
    @if ($hero['poster_avif'])
        <source type="image/avif" srcset="{{ $hero['poster_avif'] }}" sizes="100vw">
    @endif
    @if ($hero['poster_webp'])
        <source type="image/webp" srcset="{{ $hero['poster_webp'] }}" sizes="100vw">
    @endif
    <img src="{{ $hero['poster'] }}" alt="{{ $hero['poster_alt'] }}"
        width="{{ $hero['poster_width'] }}" height="{{ $hero['poster_height'] }}"
        fetchpriority="high" decoding="async"
        class="hero-poster-img absolute inset-0 size-full object-cover">
</picture>
