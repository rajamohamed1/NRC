(function () {
	var items = fragmentElement.querySelectorAll('.fragment-faq-accordion__item');

	items.forEach(function (item) {
		var button = item.querySelector('.fragment-faq-accordion__question');

		if (!button) {
			return;
		}

		button.addEventListener('click', function () {
			var isOpen = item.classList.contains('is-open');

			item.classList.toggle('is-open', !isOpen);
			button.setAttribute('aria-expanded', String(!isOpen));
		});
	});
})();
