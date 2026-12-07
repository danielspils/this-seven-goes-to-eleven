---
layout: default
---

In 2024 I was invited to play a few shows with The Long Winters in Seattle. The
only problem: I’d sold my B3, Rhodes, and other classic keyboards I’d played
years ago.

So it was time to build a new keyboard rig from the ground up. The [Crumar
Seven](https://www.crumar.it/?a=showproduct&b=36) drew me in with its style and
sound. Italian design with a classic keyboard aesthetic — and actual legs
(instead of the dreaded X stand!). The stellar Rhodes, Wurlitzer, and Clavinet
sounds covered most of my piano needs. The Seven worked great for the gigs.

But style and sound only go so far — the tedium of backing up patches, editing
the deeper settings, and connecting to the browser-based app proved to be a
royal pain. The Wi-Fi dongle was hard to connect and no sooner had I got it
working than I’d forget how. Mostly I wished for software that made sense to me
and was a pleasure to use.

After successfully building [JP Patches](https://jx-3p.com){:target="_blank" rel="noopener"},
an app for my JX-3P, I began talking to Claude about my dream software for the
Crumar Seven. Ecco: *This Seven Goes to Eleven*!

<div class="shots">
  <figure class="shot">
    <button type="button" class="shot-open" aria-label="Enlarge screenshot">
      <!-- A LOOPING GIF THAT STILL ANSWERS prefers-reduced-motion. A GIF
           cannot be stopped by CSS, but it can be NOT SERVED: a <picture>
           source matching the reduced-motion query hands the browser a still
           JPEG instead, and the animation is never downloaded or started.
           The <img> stays an <img> on purpose — assets/js/shot.js finds each
           opener's image with querySelector('img'), so a <video> here would
           return null and break the lightbox for all five shots.

           AND THE ENLARGED VIEW NEEDS ITS OWN ANSWER. data-full is an
           ATTRIBUTE: <picture> switches the thumbnail and cannot reach it, so
           a reader who asked for less motion would meet the animation the
           moment they clicked — full screen, which is the worst place for it.
           data-full-still is the same shot as a PNG, and shot.js prefers it
           under the same query. Nobody gets a bigger animation than the one
           they were served. -->
      <picture>
        <source media="(prefers-reduced-motion: reduce)"
                srcset="{{ '/assets/img/app-carousel-dark-still.jpg' | relative_url }}">
        <img src="{{ '/assets/img/app-carousel-dark.gif' | relative_url }}"
             data-full="{{ '/assets/img/app-carousel-dark-full.gif' | relative_url }}"
             data-full-still="{{ '/assets/img/app-carousel-dark.png' | relative_url }}"
             width="640" height="383" loading="lazy"
             alt="Dark theme, animated: the sound picker turns through the instruments on the connected Seven — an electric piano, a synth piano, then a vibraphone — each sliding out as the next comes forward, with the effects chain listed alongside.">
      </picture>
    </button>
  </figure>
  <figure class="shot">
    <button type="button" class="shot-open" aria-label="Enlarge screenshot">
      <img src="{{ '/assets/img/app-carousel-light-thumb.jpg' | relative_url }}"
           data-full="{{ '/assets/img/app-carousel-light.png' | relative_url }}"
           width="640" height="383" loading="lazy"
           alt="Light theme: the Patches tab, seven patches in the library down the left, and the Tine Piano detail on the right with its effects chain all switched off.">
    </button>
  </figure>
  <figure class="shot">
    <button type="button" class="shot-open" aria-label="Enlarge screenshot">
      <img src="{{ '/assets/img/app-clavi-thumb.jpg' | relative_url }}"
           data-full="{{ '/assets/img/app-clavi.png' | relative_url }}"
           width="640" height="383" loading="lazy"
           alt="Light theme: a Clavi patch showing its filter tabs and pickup switches, with FX1 open on Pedal Wha-Wha.">
    </button>
  </figure>
  <figure class="shot">
    <button type="button" class="shot-open" aria-label="Enlarge screenshot">
      <img src="{{ '/assets/img/app-backup-progress-thumb.jpg' | relative_url }}"
           data-full="{{ '/assets/img/app-backup-progress.png' | relative_url }}"
           width="640" height="383" loading="lazy"
           alt="Dark theme: a backup running over the Seven tab, the instrument's four banks of eight presets drawn as a grid with the slots already read lit, and below it the preset being read now, 30 of 32.">
    </button>
  </figure>
  <figure class="shot">
    <button type="button" class="shot-open" aria-label="Enlarge screenshot">
      <img src="{{ '/assets/img/app-backup-done-thumb.jpg' | relative_url }}"
           data-full="{{ '/assets/img/app-backup-done.png' | relative_url }}"
           width="640" height="383" loading="lazy"
           alt="Dark theme: the Backups tab with ten previous backups listed down the left, each of 32 presets, and a modal confirming that 32 presets were backed up to your computer.">
    </button>
  </figure>
</div>

## What 7/11 can do today

<ul class="features">
  <li>Connect via USB-B to USB-C cable</li>
  <li>Back up all 32 presets over USB</li>
  <li>Edit FX and parameters</li>
  <li>Build your patch from a gallery of available models and samples</li>
  <li>Load patches from the software back onto the Seven</li>
  <li>Organize patches into setlists for different shows</li>
  <li>Create custom patch and setlist names</li>
  <li>See which sounds your Seven has installed</li>
  <li>Dark / light mode</li>
</ul>

<div class="downloads">
  {% include download-buttons.svg %}
</div>

<p class="dl-version" id="dl-version" hidden></p>

<p class="mobile-note" id="dl-mobile" hidden>This is a Mac and PC desktop app. Open this page on your computer to download.</p>

<!-- THE ONE THING A DOWNLOAD CANNOT RECOVER FROM. From 1.5.8 the Mac app is
     built on Electron 45, which dropped macOS 12 — so on Monterey it mounts,
     drags across, bounces once and dies, with nothing on screen saying why.
     The update feed refuses to OFFER it to a Mac that cannot run it
     (minimumSystemVersion in latest-mac.yml), but that only protects people
     who already have the app. This page is the only path for everybody else
     and it has no OS check, so it says so instead. -->
The Mac app needs **macOS 13** or later.
{: .mac-note}

Windows may warn you the first few times — click **More info**, then **Run
anyway**. It's signed; the warning fades as more people download.
{: .win-note}

*This Seven Goes to Eleven* is free. [Donations](https://ko-fi.com/danielspils)
help cover code signing and hosting. Thanks from Seattle! - Daniel
{: .donate-line}
