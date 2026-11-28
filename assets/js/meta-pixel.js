/* OTV Agency Meta Pixel events, 1.3.9. */
(function () {
	'use strict';

	if (typeof window.fbq !== 'function') {
		return;
	}

	const storageKey = 'otvMetaPixelFormLead';
	const pagePath = window.location.pathname.replace(/\/+$/, '');
	const qualifyPath = new URL(window.otvMetaPixel.qualifyUrl).pathname.replace(/\/+$/, '');
	const bookingHosts = [
		'calendly.com', 'cal.com', 'savvycal.com', 'tidycal.com',
		'acuityscheduling.com', 'youcanbook.me', 'oncehub.com',
		'meetings.hubspot.com', 'calendar.app.google'
	];

	function readFormLead() {
		try {
			return JSON.parse(window.sessionStorage.getItem(storageKey));
		} catch {
			return null;
		}
	}

	function saveFormLead(lead) {
		try {
			if (lead) {
				window.sessionStorage.setItem(storageKey, JSON.stringify(lead));
			} else {
				window.sessionStorage.removeItem(storageKey);
			}
		} catch {
			// Tracking can still run when session storage is unavailable.
		}
	}

	function newEventId() {
		if (typeof window.crypto.randomUUID === 'function') {
			return window.crypto.randomUUID();
		}

		const bytes = window.crypto.getRandomValues(new Uint8Array(16));
		bytes[6] = (bytes[6] & 15) | 64;
		bytes[8] = (bytes[8] & 63) | 128;
		const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
		return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
	}

	function trackLead(name, id) {
		window.fbq('track', 'Lead', { content_name: name }, { eventID: id });
	}

	if (pagePath === qualifyPath) {
		saveFormLead(null);
	}

	if (window.otvMetaPixel.isResult) {
		const lead = readFormLead();
		const referrer = document.referrer ? new URL(document.referrer) : null;
		const fromQualifier = referrer && referrer.origin === window.location.origin &&
			referrer.pathname.replace(/\/+$/, '') === qualifyPath;
		const matchingLead = lead && lead.id && (!lead.resultPath || lead.resultPath === pagePath);

		if (matchingLead || fromQualifier) {
			const id = matchingLead ? lead.id : newEventId();
			saveFormLead({ id, resultPath: pagePath });
			trackLead('form', id);
		}
	}

	if (window.jQuery) {
		window.jQuery(document).on('wpformsAjaxSubmitSuccess', function (event) {
			if (!event.target.matches('form.wpforms-form, form.otv-qualifier')) {
				return;
			}

			const id = newEventId();
			saveFormLead({ id });
			trackLead('form', id);
		});
	}

	document.addEventListener('click', function (event) {
		const control = event.target.closest('a, button');
		if (!control) {
			return;
		}

		const label = control.innerText.trim().replace(/\s+/g, ' ').toLowerCase();
		const host = control.tagName === 'A' ? control.hostname.toLowerCase() : '';
		if (label === 'book a strategy call' ||
			bookingHosts.some(provider => host === provider || host.endsWith('.' + provider))) {
			trackLead('booking_click', newEventId());
		}
	}, true);
}());
