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

	var services = document.getElementById('home-services-scroll');
	var controls = document.querySelector('.home-services .services-controls');

	if (services && controls) {
		var card = services.querySelector('.service-card');
		var buttons = controls.querySelectorAll('button');
		var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

		function syncServices() {
			var position = Math.abs(services.scrollLeft);
			var end = services.scrollWidth - services.clientWidth;
			buttons[0].disabled = position <= 1;
			buttons[1].disabled = position >= end - 1;
		}

		buttons.forEach(function (button, index) {
			button.addEventListener('click', function () {
				var style = window.getComputedStyle(services);
				var distance = card.getBoundingClientRect().width + parseFloat(style.columnGap);
				var direction = style.direction === 'rtl' ? -1 : 1;
				services.scrollBy({
					left: distance * direction * (index === 0 ? -1 : 1),
					behavior: reducedMotion.matches ? 'instant' : 'smooth'
				});
				syncServices();
			});
		});

		services.addEventListener('scroll', syncServices, { passive: true });
		window.addEventListener('resize', syncServices);
		syncServices();
		controls.hidden = false;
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
