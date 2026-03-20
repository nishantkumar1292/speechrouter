<script lang="ts">
	import { browser } from '$app/environment';
	import { onDestroy } from 'svelte';
	import type { SynthesisResult } from '$lib/types.js';

	let {
		results,
		isLoading = false
	}: {
		results: SynthesisResult[];
		isLoading?: boolean;
	} = $props();

	let sorted = $derived([...results].sort((a, b) => a.latencyMs - b.latencyMs));
	let fastestId = $derived(
		sorted.length > 0 && sorted[0].status === 'success' ? sorted[0].providerId : null
	);

	let audioElements = new Set<HTMLAudioElement>();

	// Precompute blob URLs when results change, revoking old ones first
	let blobUrls = $state<Map<string, string>>(new Map());

	$effect(() => {
		const newMap = new Map<string, string>();
		for (const result of results) {
			if (result.status === 'success' && result.audioBase64 && result.mimeType) {
				const binary = atob(result.audioBase64);
				const bytes = new Uint8Array(binary.length);
				for (let i = 0; i < binary.length; i++) {
					bytes[i] = binary.charCodeAt(i);
				}
				const blob = new Blob([bytes], { type: result.mimeType });
				newMap.set(result.providerId, URL.createObjectURL(blob));
			}
		}

		// Revoke old URLs
		for (const url of blobUrls.values()) {
			URL.revokeObjectURL(url);
		}

		blobUrls = newMap;
	});

	function handlePlay(event: Event) {
		const currentAudio = event.target as HTMLAudioElement;
		for (const el of audioElements) {
			if (el !== currentAudio && !el.paused) {
				el.pause();
			}
		}
	}

	function registerAudio(el: HTMLAudioElement) {
		audioElements.add(el);
		return {
			destroy() {
				audioElements.delete(el);
			}
		};
	}

	onDestroy(() => {
		if (browser) {
			for (const url of blobUrls.values()) {
				URL.revokeObjectURL(url);
			}
		}
	});
</script>

<div class="flex flex-col gap-3">
	<h2 class="text-lg font-semibold text-text">Results</h2>

	{#if isLoading}
		<div class="flex items-center gap-3 rounded-lg border border-border p-6">
			<div
				class="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent"
			></div>
			<span class="text-text-muted">Synthesizing audio...</span>
		</div>
	{/if}

	{#if sorted.length > 0}
		<div class="flex flex-col gap-3">
			{#each sorted as result (result.providerId)}
				<div
					class="rounded-lg border p-4 {result.status === 'error'
						? 'border-error/50 bg-error/5'
						: result.providerId === fastestId
							? 'border-success/50 bg-success/5'
							: 'border-border'}"
				>
					<div class="mb-2 flex items-center justify-between">
						<div class="flex items-center gap-2">
							<span class="font-medium text-text">{result.providerName}</span>
							{#if result.providerId === fastestId}
								<span class="rounded bg-success/20 px-1.5 py-0.5 text-xs text-success"
									>Fastest</span
								>
							{/if}
						</div>
						<span
							class="font-mono text-sm {result.status === 'error'
								? 'text-error'
								: 'text-text-muted'}"
						>
							{result.latencyMs.toLocaleString()}ms
						</span>
					</div>

					{#if result.status === 'success' && blobUrls.has(result.providerId)}
						<!-- svelte-ignore a11y_media_has_caption -->
						<audio
							controls
							src={blobUrls.get(result.providerId)}
							onplay={handlePlay}
							use:registerAudio
							class="w-full"
						></audio>
					{:else if result.status === 'error'}
						<p class="text-error">{result.error}</p>
					{/if}
				</div>
			{/each}
		</div>
	{:else if !isLoading}
		<p class="text-text-muted">
			Enter text, select models, and click Synthesize to hear results.
		</p>
	{/if}
</div>
