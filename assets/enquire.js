/* STUDIO ROVIK: enquiry pop-up.
   Opens 10 seconds after the page is ready (after the opening animation on the home page).
   The page behind is blurred. Closes with the cross, Escape, or a click outside the panel.
   Shown once per browser session; never on a page reached from a deep link to #contact.
   SENDING: posts to Formspree (FORM_ENDPOINT), which emails the enquiry to studiorovik@gmail.com. */
(function () {
  // PREVIEW: false so it opens on every load while reviewing. LAUNCH: true.
  var ONCE_PER_SESSION = true;
  var DELAY = 10000;
  // The Formspree form's address. While it is empty the pop-up never opens.
  var FORM_ENDPOINT = 'https://formspree.io/f/mqpbbqzr';
  var KEY = 'rovik-enquire';
  try { if (ONCE_PER_SESSION && sessionStorage.getItem(KEY)) return; } catch (e) {}
  if (location.hash === '#contact' || !FORM_ENDPOINT) return;

  var d = document.documentElement, root, panel, lastFocus, opened = false;

  function build() {
    root = document.createElement('div');
    root.className = 'enq';
    root.innerHTML =
      '<div class="enq-veil" data-close></div>' +
      '<div class="enq-panel" tabindex="-1" role="dialog" aria-modal="true" aria-label="Enquire with STUDIO ROVIK">' +
        '<button class="enq-x" type="button" aria-label="Close" data-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5 L19 19 M19 5 L5 19"/></svg></button>' +
        '<form class="enq-form" novalidate>' +
          '<p class="enq-kicker enq-logo"><span class="home" role="img" aria-label="STUDIO ROVIK"><span class="hzt" aria-hidden="true"><span class="hzw">STUDIO ROVIK</span><svg class="hzs" viewBox="0 0 39.4 100" focusable="false"><polygon points="0,100 9.4,100 39.4,0 30,0"/></svg></span></span></p>' +
          '<p class="enq-lead">Leave your email and tell us what brings you here. Every message is read by the studio personally.</p>' +
          '<fieldset class="enq-choices"><legend class="enq-sr">What brings you here?</legend>' +
            '<label class="enq-choice"><input type="radio" name="reason" value="project" checked><span>I want to explore my options</span></label>' +
            '<label class="enq-choice"><input type="radio" name="reason" value="studio"><span>I’d like to know more about the studio</span></label>' +
          '</fieldset>' +
          '<div class="enq-row">' +
            '<div class="enq-field">' +
              '<input id="enq-email" class="enq-input" type="email" name="email" autocomplete="email" inputmode="email" placeholder=" " required>' +
              '<label for="enq-email" class="enq-label">Your email address</label>' +
              '<span class="enq-line" aria-hidden="true"><span class="enq-sweep"></span><span class="enq-fill"></span></span>' +
            '</div>' +
            '<button class="enq-go" type="submit">Continue</button>' +
          '</div>' +
          '<p class="enq-err" role="alert" aria-live="polite"></p>' +
          '<p class="enq-note">No mailing lists. Your details stay with the studio and go nowhere else. <a href="privacy.html">Privacy policy</a></p>' +
        '</form>' +
        '<div class="enq-done" hidden>' +
          '<p class="enq-kicker enq-logo"><span class="home" role="img" aria-label="STUDIO ROVIK"><span class="hzt" aria-hidden="true"><span class="hzw">STUDIO ROVIK</span><svg class="hzs" viewBox="0 0 39.4 100" focusable="false"><polygon points="0,100 9.4,100 39.4,0 30,0"/></svg></span></span></p>' +
          '<h2 class="enq-title" tabindex="-1">Thank you.</h2>' +
          '<p class="enq-lead">We’ll reply to you personally.</p>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);
    panel = root.querySelector('.enq-panel');

    root.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') trap(e);
    });
    var form = root.querySelector('.enq-form'), email = root.querySelector('#enq-email'), err = root.querySelector('.enq-err');
    email.addEventListener('input', function () { root.classList.remove('enq-bad'); err.textContent = ''; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        root.classList.remove('enq-bad'); void root.offsetWidth; root.classList.add('enq-bad');
        err.textContent = 'Please enter a valid email address.';
        email.focus();
        return;
      }
      // Sent to Formspree, which emails the enquiry to the studio. Only a confirmed send shows "Thank you".
      var go = form.querySelector('.enq-go'), reason = form.querySelector('input[name="reason"]:checked');
      go.disabled = true; go.textContent = 'Sending';
      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.value.trim(),
          reason: reason && reason.value === 'studio' ? 'Would like to know more about the studio' : 'Wants to explore their options',
          page: location.pathname,
          _subject: 'Website enquiry'
        })
      }).then(function (r) {
        if (!r.ok) throw new Error('send failed');
        form.hidden = true;
        var done = root.querySelector('.enq-done');
        done.hidden = false;
        done.querySelector('.enq-title').focus();
        remember();
      }).catch(function () {
        go.disabled = false; go.textContent = 'Continue';
        err.innerHTML = 'Sorry, that didn\u2019t send. Please email <a href="mailto:studiorovik@gmail.com">studiorovik@gmail.com</a>.';
      });
    });
  }

  function focusables() {
    return Array.prototype.filter.call(panel.querySelectorAll('button, input, a[href], [tabindex]:not([tabindex="-1"])'),
      function (el) { return !el.closest('[hidden]') && !el.disabled; });
  }
  function trap(e) {
    var f = focusables(); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function remember() { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }

  function open() {
    if (opened) return; opened = true;
    if (!root) build();
    lastFocus = document.activeElement;
    d.classList.add('enq-open');
    requestAnimationFrame(function () { root.classList.add('is-in'); });
    setTimeout(function () { panel.focus({ preventScroll: true }); }, 50);
  }
  function close() {
    if (!root) return;
    root.classList.remove('is-in');
    d.classList.remove('enq-open');
    remember();
    setTimeout(function () { if (root && root.parentNode) root.parentNode.removeChild(root); root = null; }, 600);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function start() {
    // On the home page, wait for the opening animation to finish before counting.
    var wait = function () {
      if (d.classList.contains('intro') || d.classList.contains('intro-reveal')) return setTimeout(wait, 250);
      setTimeout(open, DELAY);
    };
    wait();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
