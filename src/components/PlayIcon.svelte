<script lang="ts">
	let { loading = false }: { loading?: boolean } = $props();

	const id = $props.id();
	const disc =
		'M98.1 50C98.1 57.9 95.2 66.9 91.1 73.7C87 80.5 80.4 86.9 73.6 90.8C66.7 94.8 57.8 97.5 50 97.4C42.2 97.4 33.4 94.6 26.5 90.7C19.7 86.7 12.9 80.5 8.9 73.7C4.9 66.9 2.7 58 2.6 50C2.5 42 4.4 32.8 8.4 26C12.3 19.1 19.3 12.5 26.2 8.8C33.1 5 42.1 3.3 50 3.4C57.9 3.5 66.7 5.4 73.6 9.2C80.4 13 87 19.5 91.1 26.3C95.2 33.1 98.1 42.1 98.1 50Z';
	const ring =
		'M90.9 50C90.8 56.7 88.2 64.2 84.8 70.1C81.3 75.9 76 81.5 70.2 84.9C64.4 88.4 56.8 90.4 50 90.5C43.2 90.7 35.3 89 29.4 85.6C23.5 82.3 17.9 76.4 14.6 70.4C11.3 64.5 9.8 56.8 9.8 50C9.9 43.2 11.6 35.6 14.9 29.8C18.3 23.9 23.9 18.4 29.8 15C35.6 11.6 43.2 9.2 50 9.2C56.8 9.2 64.4 11.4 70.3 14.8C76.2 18.2 81.9 23.8 85.3 29.6C88.7 35.5 90.9 43.3 90.9 50Z';
</script>

<svg class={{ loading }} viewBox="0 0 100 100" aria-hidden="true">
	<clipPath id="{id}-disc"><path d={disc} /></clipPath>
	<path class="disc" d={disc} />
	<image class="wash" href="/paper/wash_light.webp" x="-60" y="-10" width="280" height="122" preserveAspectRatio="xMidYMid slice" clip-path="url(#{id}-disc)" />
	<path class="outline" d={disc} />
	<path class="ring" d={ring} pathLength="100" />
	<path class="triangle" d="M40 31.5Q41 50 39.6 68.8Q56.5 60.6 71.5 50.2Q56 39.4 40 31.5Z" />
</svg>

<style>
	svg {
		display: block;
		overflow: visible;
		isolation: isolate;
	}

	.disc {
		fill: var(--red);
	}

	.wash {
		mix-blend-mode: luminosity;
		opacity: 0.42;
	}

	.outline {
		fill: none;
		stroke: #2b231b;
		stroke-width: 1.5;
	}

	.ring {
		fill: none;
		stroke: var(--on-red);
		stroke-width: 1.3;
		opacity: 0.8;
		transform-origin: 50px 50px;
	}

	.triangle {
		fill: var(--on-red);
		stroke: var(--on-red);
		stroke-width: 3;
		stroke-linejoin: round;
	}

	.loading .ring {
		stroke-dasharray: 30 70;
		stroke-width: 2.4;
		opacity: 1;
		animation: turn 1.4s linear infinite;
	}

	@keyframes turn {
		to {
			transform: rotate(1turn);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.loading .ring {
			animation: none;
		}
	}
</style>
