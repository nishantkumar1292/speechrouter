<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import NavBar from '$lib/components/NavBar.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>SpeechRouter — Compare Speech Models</title>
</svelte:head>

<div class="mx-auto min-h-screen max-w-4xl bg-surface px-4 py-8 text-text sm:px-6">
	<NavBar />

	<main class="flex flex-col gap-8">
		{@render children()}
	</main>

	<footer class="mt-12 border-t border-border pt-6 text-center text-sm text-text-muted">
		<p>SpeechRouter — Open source speech model comparison tool</p>
	</footer>
</div>
