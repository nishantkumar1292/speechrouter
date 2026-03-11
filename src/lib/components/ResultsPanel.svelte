<script lang="ts">
	import type { TranscriptionResult } from '$lib/types.js';

	let {
		results,
		isLoading = false
	}: {
		results: TranscriptionResult[];
		isLoading?: boolean;
	} = $props();

	let sorted = $derived([...results].sort((a, b) => a.latencyMs - b.latencyMs));
	let fastestId = $derived(sorted.length > 0 && sorted[0].status === 'success' ? sorted[0].providerId : null);
</script>

<div class="flex flex-col gap-3">
	<h2 class="text-lg font-semibold text-text">Results</h2>

	{#if isLoading}
		<div class="flex items-center gap-3 rounded-lg border border-border p-6">
			<div class="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
			<span class="text-text-muted">Transcribing audio...</span>
		</div>
	{/if}

	{#if sorted.length > 0}
		<div class="flex flex-col gap-3">
			{#each sorted as result, i}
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
								<span class="rounded bg-success/20 px-1.5 py-0.5 text-xs text-success">Fastest</span>
							{/if}
						</div>
						<div class="flex items-center gap-3 text-sm">
							{#if result.confidence != null}
								<span class="text-text-muted" title="Confidence">
									{(result.confidence * 100).toFixed(1)}%
								</span>
							{/if}
							<span
								class="font-mono {result.status === 'error' ? 'text-error' : 'text-text-muted'}"
							>
								{result.latencyMs.toLocaleString()}ms
							</span>
						</div>
					</div>

					{#if result.status === 'success'}
						<p class="text-text leading-relaxed">{result.text}</p>
					{:else}
						<p class="text-error">{result.error}</p>
					{/if}
				</div>
			{/each}
		</div>
	{:else if !isLoading}
		<p class="text-text-muted">Record or upload audio, select models, and click Transcribe to see results.</p>
	{/if}
</div>
