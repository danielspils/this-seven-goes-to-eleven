// Click any screenshot to open it full size, then page through the set with
// the arrow keys or the on-screen controls. A native <dialog> supplies
// Escape, focus handling and the backdrop.
(function () {
  // POST IMAGES JOIN THE SAME LIGHTBOX. A Notes post writes a plain markdown
  // image — ![alt](/assets/img/x.png) — the way jx-3p.com's posts do, so
  // writing one needs no button markup and no separate -thumb file. CSS shows
  // it small; this wraps each one in the opener the homepage strip already
  // uses, so the site has ONE enlarge mechanism rather than two that drift.
  //
  // The image is its own "full" version here: a post screenshot is published
  // once, at the size it was captured, and a second file to keep in sync would
  // be a second thing to forget.
  for (const img of document.querySelectorAll('.post img')) {
    if (img.closest('.shot-open')) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'shot-open post-shot';
    btn.setAttribute('aria-label', `Enlarge: ${img.alt || 'image'}`);
    img.parentNode.insertBefore(btn, img);
    btn.appendChild(img);
  }

  const openers = [...document.querySelectorAll('.shot-open')];
  if (!openers.length) return;

  // No captions under the thumbnails — the screenshots are the point and a
  // line of type under each put the page height back where it started
  // (Daniel, 2026-08-12). The enlarged view keeps its position counter, which
  // is the one thing a reader cannot work out from the picture.
  // The strip shows small JPEGs; the enlarged view loads the full PNG. Three
  // full-size screenshots came to 1.5MB, all of it downloaded to draw
  // thumbnails a few hundred pixels wide — on a phone the dialog opened onto a
  // dimmed screen and sat there waiting for an image (Daniel, 2026-08-12).
  // LESS MOTION HAS TO SURVIVE THE CLICK, and the two halves of a shot answer
  // for it differently. The THUMBNAIL is handled by the browser: the first
  // shot is an animated GIF inside a <picture> whose reduced-motion <source>
  // serves a still JPEG, chosen before anything is fetched. The FULL image
  // cannot be, because data-full is an attribute and <picture> does not reach
  // attributes — so without this the reader who asked for less motion would
  // get the animation handed straight back, full screen, which is the worst
  // place to meet it. data-full-still is the same shot as a still, and it wins
  // whenever the query matches.
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const shots = openers.map((o) => ({ el: o.querySelector('img'), alt: o.querySelector('img').alt }));

  // BOTH ARE RESOLVED WHEN THE DIALOG OPENS, NOT WHEN THE PAGE LOADS. The
  // setting can change while the page is open — macOS Reduce Motion is a
  // switch in System Settings, not a build-time fact — and a value read once
  // at startup would keep serving whatever was true then. currentSrc is what
  // the browser actually chose for the thumbnail; it falls back to src for the
  // four plain <img> shots and for a currentSrc not yet resolved.
  const thumbOf = (shot) => shot.el.currentSrc || shot.el.src;
  const fullOf = (shot) => {
    const d = shot.el.dataset;
    if (lessMotion.matches && d.fullStill) return d.fullStill;
    return d.full || thumbOf(shot);
  };
  let index = 0;

  const dialog = document.createElement('dialog');
  dialog.className = 'shot-modal';
  dialog.innerHTML =
    '<button class="shot-nav prev" aria-label="Previous">‹</button>' +
    '<img alt="">' +
    '<button class="shot-nav next" aria-label="Next">›</button>' +
    '<p class="shot-caption"></p>';
  document.body.appendChild(dialog);

  const img = dialog.querySelector('img');
  const caption = dialog.querySelector('.shot-caption');
  const show = (i) => {
    index = (i + shots.length) % shots.length;   // wraps both ways
    const shot = shots[index];
    // The thumbnail first — it is already downloaded, so the dialog has
    // something in it the instant it opens — then the full image swapped in
    // behind it once it arrives. The guard matters: on a slow connection you
    // can page past a picture before it loads, and without it a late arrival
    // would replace whatever you had moved on to.
    const thumb = thumbOf(shot);
    const fullSrc = fullOf(shot);
    img.src = thumb;
    img.alt = shot.alt;
    caption.textContent = shots.length > 1 ? `${index + 1} of ${shots.length}` : '';
    if (fullSrc !== thumb) {
      const full = new Image();
      full.onload = () => { if (shots[index] === shot) img.src = fullSrc; };
      full.src = fullSrc;
    }
  };

  // Background scrolling is locked in CSS, off the [open] attribute the
  // browser maintains itself — deliberately not a class toggled from here,
  // which would leave the page unscrollable if any exit path missed it.
  openers.forEach((o, i) => o.addEventListener('click', () => { show(i); dialog.showModal(); }));
  dialog.querySelector('.prev').addEventListener('click', (e) => { e.stopPropagation(); show(index - 1); });
  dialog.querySelector('.next').addEventListener('click', (e) => { e.stopPropagation(); show(index + 1); });
  img.addEventListener('click', () => dialog.close());
  // A click on the backdrop lands on the dialog element itself.
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
  });
})();
