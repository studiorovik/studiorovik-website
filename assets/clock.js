// London clock for the header. Progressive: without JavaScript the clock simply doesn't show.
(function () {
  var el = document.querySelector('.clock');
  if (!el || !window.Intl) return;
  var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  function tick() { el.textContent = fmt.format(new Date()) + ' LON'; }
  tick();
  setInterval(tick, 1000);
})();
