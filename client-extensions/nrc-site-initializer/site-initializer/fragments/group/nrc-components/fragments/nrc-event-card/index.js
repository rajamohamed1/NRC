(function () {
	var main = fragmentElement.querySelector('img.ph');

	/* The two blurred layers repeat the photo */

	fragmentElement.querySelectorAll('img.phb').forEach(function (img) {
		img.src = main ? main.getAttribute('src') : '';
	});
})();
