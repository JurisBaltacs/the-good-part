declare namespace App {
	interface Locals {
		edition: import('#i18n/editions.ts').Edition;
		owner: boolean;
	}
}

interface Document {
	readonly prerendering?: boolean;
}
