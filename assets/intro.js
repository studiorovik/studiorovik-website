/* STUDIO ROVIK: opening sequence (home page only).
   1. The slash appears large in the centre, then settles into its place in the header.
   2. STUDIO ROVIK appears in the centre, then settles beside it.
   3. The home page opens.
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

  var EASE_MOVE = 'cubic-bezier(.5,0,.1,1)';
  var EASE_IN = 'cubic-bezier(.2,.6,.2,1)';
  var anims = [], timers = [], layer, finished = false;

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function cleanup() {
    if (finished) return; finished = true;
    timers.forEach(clearTimeout);
    anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    var parts = document.querySelectorAll('.hdr .hzw, .hdr .hzs');
    for (var i = 0; i < parts.length; i++) parts[i].style.opacity = '';
    d.classList.add('intro-reveal');
    d.classList.remove('intro');
    setTimeout(function () { d.classList.remove('intro-reveal'); }, 1200);
    ['click', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { window.removeEventListener(t, cleanup, true); });
    try { sessionStorage.setItem('rovik-intro', '1'); } catch (e) {}
  }

  function center(r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  function run() {
    if (!document.querySelector('main#top .statement')) { d.classList.remove('intro'); return; }
    var hSlash = document.querySelector('.hdr .hzs');
    var hWord = document.querySelector('.hdr .hzw');
    if (!hSlash || !hWord || getComputedStyle(hWord).display === 'none') { cleanup(); return; }
    window.scrollTo(0, 0);
    ['click', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { window.addEventListener(t, cleanup, true); });

    layer = document.createElement('div');
    layer.className = 'intro-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<svg class="intro-slash" viewBox="0 0 39.4 100"><polygon points="0,100 9.4,100 39.4,0 30,0"/></svg>' +
                      '<span class="intro-word">STUDIO ROVIK</span>';
    document.body.appendChild(layer);
    var bSlash = layer.querySelector('.intro-slash');
    var bWord = layer.querySelector('.intro-word');

    var vw = window.innerWidth, vh = window.innerHeight;
    var mid = { x: vw / 2, y: vh / 2 };

    // Slash: appear, hold, settle into the header.
    var sT = hSlash.getBoundingClientRect(), sB = bSlash.getBoundingClientRect();
    var sC = center(sT), sScale = sT.height / sB.height;
    anims.push(bSlash.animate([
      { opacity: 0, transform: 'translate(-50%,-50%) scale(.94)' },
      { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }
    ], { duration: 900, delay: 200, easing: EASE_IN, fill: 'both' }));
    anims.push(bSlash.animate([
      { transform: 'translate(-50%,-50%) scale(1)' },
      { transform: 'translate(calc(-50% + ' + (sC.x - mid.x) + 'px), calc(-50% + ' + (sC.y - mid.y) + 'px)) scale(' + sScale + ')' }
    ], { duration: 1400, delay: 1500, easing: EASE_MOVE, fill: 'forwards' }));
    later(function () { hSlash.style.opacity = '1'; bSlash.style.visibility = 'hidden'; }, 2900);

    // Wordmark: appear in the centre, hold, settle beside the slash.
    var wT = hWord.getBoundingClientRect(), wB = bWord.getBoundingClientRect();
    var wC = center(wT), wScale = wT.width / wB.width;
    anims.push(bWord.animate([
      { opacity: 0, transform: 'translate(-50%,-50%) translateY(10px)' },
      { opacity: 1, transform: 'translate(-50%,-50%) translateY(0)' }
    ], { duration: 900, delay: 2700, easing: EASE_IN, fill: 'both' }));
    anims.push(bWord.animate([
      { transform: 'translate(-50%,-50%) scale(1)' },
      { transform: 'translate(calc(-50% + ' + (wC.x - mid.x) + 'px), calc(-50% + ' + (wC.y - mid.y) + 'px)) scale(' + wScale + ')' }
    ], { duration: 1300, delay: 3900, easing: EASE_MOVE, fill: 'forwards' }));
    later(function () { hWord.style.opacity = '1'; bWord.style.visibility = 'hidden'; }, 5200);

    // Home page opens.
    later(cleanup, 5250);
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
