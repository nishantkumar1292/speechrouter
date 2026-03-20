<script lang="ts">
	import { page } from '$app/state';
	import ThemeToggle from './ThemeToggle.svelte';

	const links = [
		{ href: '/', label: 'Speech to Text' },
		{ href: '/tts', label: 'Text to Speech' }
	];
</script>

<header class="mb-8 flex items-center justify-between">
	<div class="flex items-center gap-6">
		<h1 class="text-3xl font-bold text-text">SpeechRouter</h1>
		<nav class="flex gap-1">
			{#each links as link}
				<a
					href={link.href}
					class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors {page.url
						.pathname === link.href
						? 'bg-primary/10 text-primary'
						: 'text-text-muted hover:text-text'}"
				>
					{link.label}
				</a>
			{/each}
		</nav>
	</div>
	<ThemeToggle />
</header>
