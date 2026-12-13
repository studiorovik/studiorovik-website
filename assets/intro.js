/* STUDIO ROVIK: opening sequence (home page only).
   The full wordmark, STUDIO ROVIK /, fades in at the centre of a white screen,
   holds for a moment, then fades away as the home page fades in.
   Plays once per browser session; skipped for reduced-motion users, deep links (#about etc.)
   and when the page is not the home page. Any click, key or scroll finishes it straight away.
   Without JavaScript the site simply loads with no intro. */
(function () {
  var d = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // LAUNCH: set to false to make it play on every load while reviewing changes.
  // true = returning visitors see it once per browser session.
  var ONCE_PER_SESSION = true;
  var seen = false;
  try { seen = ONCE_PER_SESSION && sessionStorage.getItem('rovik-intro') === '1'; } catch (e) {}
  if (reduce || seen || location.hash || !Element.prototype.animate) return;
  d.classList.add('intro');
  try { history.scrollRestoration = 'manual'; } catch (e) {}

  var EASE = 'cubic-bezier(.4,0,.2,1)';
  var IN_DELAY = 300, IN = 1300;      // fade in
  var HOLD = 1100;                    // fully visible
  var OUT = 1200;                     // fade out
  var anims = [], timers = [], layer, finished = false, revealed = false;

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function reveal() {
    if (revealed) return; revealed = true;
    d.classList.add('intro-reveal');
    d.classList.remove('intro');
    setTimeout(function () { d.classList.remove('intro-reveal'); }, 1500);
  }

  function cleanup() {
    if (finished) return; finished = true;
    timers.forEach(clearTimeout);
    anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    reveal();
    ['click', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { window.removeEventListener(t, cleanup, true); });
    try { sessionStorage.setItem('rovik-intro', '1'); } catch (e) {}
  }

  function run() {
    if (!document.querySelector('main#top .statement')) { d.classList.remove('intro'); return; }
    window.scrollTo(0, 0);
    ['click', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { window.addEventListener(t, cleanup, true); });

    layer = document.createElement('div');
    layer.className = 'intro-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<span class="intro-mark"><span class="intro-word">STUDIO ROVIK</span>' +
      '<svg class="intro-slash" viewBox="0 0 39.4 100"><polygon points="0,100 9.4,100 39.4,0 30,0"/></svg></span>';
    document.body.appendChild(layer);
    var mark = layer.querySelector('.intro-mark');

    var outAt = IN_DELAY + IN + HOLD;
    anims.push(mark.animate([
      { opacity: 0, transform: 'translate(-50%,-50%) translateY(8px)' },
      { opacity: 1, transform: 'translate(-50%,-50%) translateY(0)' }
    ], { duration: IN, delay: IN_DELAY, easing: EASE, fill: 'both' }));
    anims.push(layer.animate([{ opacity: 1 }, { opacity: 0 }],
      { duration: OUT, delay: outAt, easing: EASE, fill: 'forwards' }));

    // The page begins to fade in while the wordmark fades out, so the two cross.
    later(reveal, outAt + OUT * 0.35);
    later(cleanup, outAt + OUT + 50);
  }

  function ready() {
    var go = function () { if (!finished) run(); };
    if (document.fonts && document.fonts.ready) {
      var t = setTimeout(go, 800);
      document.fonts.ready.then(function () { clearTimeout(t); go(); });
    } else go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
