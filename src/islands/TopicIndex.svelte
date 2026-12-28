<script lang="ts">
	import { episodeOf } from '#lib/content.ts';
	import { openLibrary } from '#lib/library.svelte.ts';

	const library = openLibrary();
</script>

<div class="index">
	{#each library.topics as topic (topic.slug)}
		<section>
			<h2><a href="/topics/{topic.slug}">{topic.name}</a></h2>
			<ul>
				{#each topic.clips as clip (clip.slug)}
					<li>
						<a href="/clips/{clip.slug}">{clip.title}</a><i aria-hidden="true"></i><span>{episodeOf(clip).speaker}</span>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>

<style>
	.index {
		columns: 2;
		column-gap: 64px;
		column-rule: 1px solid var(--line);
		margin-top: 44px;
	}

	section {
		break-inside: avoid;
		padding-bottom: 32px;
	}

	h2 {
		font-size: 34px;
		margin-bottom: 6px;
	}

	h2 a,
	li a {
		text-decoration: none;
	}

	h2 a:hover,
	li a:hover {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}

	li {
		display: flex;
		align-items: baseline;
		gap: 8px;
		padding: 3px 0;
	}

	i {
		flex: 1;
		min-width: 18px;
		border-bottom: 2px dotted var(--line);
	}

	span {
		font-style: italic;
		color: var(--soft);
		text-align: right;
	}

	@media (max-width: 860px) {
		.index {
			columns: 1;
		}
	}
</style>
