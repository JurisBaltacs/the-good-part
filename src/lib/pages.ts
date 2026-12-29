export function redrawPagesAhead() {
	for (const old of document.querySelectorAll('script[type="speculationrules"]')) {
		const rules = document.createElement('script');
		rules.type = 'speculationrules';
		rules.textContent = old.textContent;
		old.replaceWith(rules);
	}
}
