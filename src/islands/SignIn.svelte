<script lang="ts">
	import { actions } from 'astro:actions';

	let password = $state('');
	let sending = $state(false);
	let problem = $state('');

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (sending) return;
		sending = true;
		const { error } = await actions.signIn({ password });
		if (!error) return location.reload();
		problem = error.message;
		sending = false;
	}
</script>

<form onsubmit={submit}>
	<label class="label" for="password">Password</label>
	<input class="field" id="password" type="password" autocomplete="current-password" bind:value={password} oninput={() => (problem = '')} required />
	<button class="button" type="submit" disabled={sending}>Sign in</button>
	<p role="alert">{problem}</p>
</form>

<style>
	form {
		max-width: 340px;
		min-height: 40vh;
		margin-top: 36px;
	}

	.button {
		margin-top: 14px;
	}

	p {
		margin-top: 12px;
		font-style: italic;
	}
</style>
