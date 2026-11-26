/* OTV Agency 1.3.8: light/dark toggle (choice remembered) and the header Services menu. */
(function () {
	'use strict';
	var root = document.documentElement;
	var toggle = document.querySelector('[data-theme-toggle]');

	function sync() {
		var dark = root.getAttribute('data-theme') === 'dark';
		toggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
		toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
	}

	if (toggle) {
		toggle.addEventListener('click', function () {
			var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
			root.setAttribute('data-theme', next);
			root.classList.toggle('otv-theme-dark', next === 'dark');
			try { localStorage.setItem('otv-theme', next); } catch (e) {}
			sync();
		});
		sync();
	}

	// Close the Services menu on outside click or Escape.
	document.addEventListener('click', function (event) {
		document.querySelectorAll('.nav-menu[open]').forEach(function (menu) {
			if (!menu.contains(event.target)) menu.removeAttribute('open');
		});
	});
	document.addEventListener('keydown', function (event) {
		if (event.key !== 'Escape') return;
		document.querySelectorAll('.nav-menu[open]').forEach(function (menu) {
			menu.removeAttribute('open');
			menu.querySelector('summary').focus();
		});
	});
})();
