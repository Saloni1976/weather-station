// Small progressive enhancements. The site still works without JavaScript.
(function () {
  var unit = 'C';
  try { unit = localStorage.getItem('unit') === 'F' ? 'F' : 'C'; } catch (e) {}

  function convert(c) { return unit === 'F' ? c * 9 / 5 + 32 : c; }

  function applyUnit() {
    document.querySelectorAll('[data-temp]').forEach(function (el) {
      var value = convert(parseFloat(el.getAttribute('data-temp'))).toFixed(1);
      if (el.hasAttribute('data-big')) el.innerHTML = value + '<span>°' + unit + '</span>';
      else el.textContent = value + '°' + unit;
    });
    document.querySelectorAll('[data-delta]').forEach(function (el) {
      var d = parseFloat(el.getAttribute('data-delta'));
      if (unit === 'F') d = d * 9 / 5;
      el.textContent = (d > 0 ? '+' : '') + d.toFixed(1) + '°' + unit;
    });
    document.querySelectorAll('[data-unit-label]').forEach(function (el) { el.textContent = '°' + unit; });
    var btn = document.getElementById('unit-toggle');
    if (btn) {
      btn.textContent = unit === 'C' ? 'Show °F' : 'Show °C';
      btn.setAttribute('aria-pressed', unit === 'F');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('unit-toggle');
    if (btn) btn.addEventListener('click', function () {
      unit = unit === 'C' ? 'F' : 'C';
      try { localStorage.setItem('unit', unit); } catch (e) {}
      applyUnit();
    });
    applyUnit();

    // Confirm before destructive actions
    document.querySelectorAll('form[data-confirm]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        if (!window.confirm(form.getAttribute('data-confirm'))) e.preventDefault();
      });
    });

    // Auto-apply the station filter
    document.querySelectorAll('select[data-autosubmit]').forEach(function (sel) {
      sel.addEventListener('change', function () { sel.form.submit(); });
    });

    // Chart tabs: without JavaScript all charts are simply stacked
    var tabs = document.querySelector('.tabs');
    if (tabs) {
      var buttons = tabs.querySelectorAll('button');
      var panels = document.querySelectorAll('[data-panel]');
      var show = function (key) {
        panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== key; });
        buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-chart') === key); });
      };
      tabs.hidden = false;
      document.querySelectorAll('.chart-title').forEach(function (t) { t.classList.add('visually-hidden'); });
      buttons.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-chart')); }); });
      show(buttons[0].getAttribute('data-chart'));
    }
  });
})();