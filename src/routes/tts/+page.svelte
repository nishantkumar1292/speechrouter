<script lang="ts">
	import TextInput from '$lib/components/TextInput.svelte';
	import ModelSelector from '$lib/components/ModelSelector.svelte';
	import TTSResultsPanel from '$lib/components/TTSResultsPanel.svelte';
	import type { SynthesizeResponse, SynthesisResult } from '$lib/types.js';

	let { data } = $props();

	let text = $state('');
	let selectedProviders = $state<string[]>([]);
	let results = $state<SynthesisResult[]>([]);
	let isLoading = $state(false);
	let errorMessage = $state<string | null>(null);

	let canSynthesize = $derived(text.trim().length > 0 && selectedProviders.length > 0 && !isLoading);

	async function synthesize() {
		if (!canSynthesize) return;

		isLoading = true;
		results = [];
		errorMessage = null;

		try {
			const res = await fetch('/api/synthesize', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					text: text.trim(),
					providers: selectedProviders
				})
			});

			if (!res.ok) {
				const body = await res.json().catch(() => ({ message: res.statusText }));
				throw new Error(body.message || `HTTP ${res.status}`);
			}

			const data: SynthesizeResponse = await res.json();
			results = data.results;
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Something went wrong';
		} finally {
			isLoading = false;
		}
	}
</script>

<p class="mb-4 text-text-muted">Compare text-to-speech models side by side</p>

<!-- Step 1: Text Input -->
<section>
	<TextInput bind:value={text} disabled={isLoading} />
</section>

<!-- Step 2: Model Selection -->
<section>
	<ModelSelector providers={data.providers} bind:selected={selectedProviders} disabled={isLoading} />
</section>

<!-- Synthesize Button -->
<section>
	<button
		onclick={synthesize}
		disabled={!canSynthesize}
		class="rounded-lg bg-primary px-8 py-3 text-lg font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
	>
		{isLoading ? 'Synthesizing...' : 'Synthesize'}
	</button>

	{#if errorMessage}
		<p class="mt-2 text-error">{errorMessage}</p>
	{/if}
</section>

<!-- Step 3: Results -->
<section>
	<TTSResultsPanel {results} {isLoading} />
</section>
