// London clock for the header. Progressive: without JavaScript the clock simply doesn't show.
(function () {
  var els = document.querySelectorAll('.clock, .c-clock');
  if (!els.length || !window.Intl) return;
  var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  function tick() {
    var t = fmt.format(new Date());
    for (var i = 0; i < els.length; i++) els[i].textContent = els[i].classList.contains('c-clock') ? t : t + ' LON';
  }
  tick();
  setInterval(tick, 1000);
})();
