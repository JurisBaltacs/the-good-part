declare namespace App {
	interface Locals {
		edition: import('#i18n/editions.ts').Edition;
	}
}

interface Document {
	readonly prerendering?: boolean;
}
