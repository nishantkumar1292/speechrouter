<script lang="ts">
	import type { ProviderInfo } from '$lib/types.js';

	let {
		providers,
		selected = $bindable([]),
		disabled = false
	}: {
		providers: ProviderInfo[];
		selected: string[];
		disabled?: boolean;
	} = $props();

	function toggleProvider(id: string) {
		if (selected.includes(id)) {
			selected = selected.filter((s) => s !== id);
		} else {
			selected = [...selected, id];
		}
	}

	function selectAll() {
		selected = providers.map((p) => p.id);
	}

	function clearAll() {
		selected = [];
	}

	let allSelected = $derived(selected.length === providers.length);
</script>

<div class="flex flex-col gap-3">
	<div class="flex items-center gap-3">
		<h2 class="text-lg font-semibold text-text">Models</h2>
		<button
			onclick={allSelected ? clearAll : selectAll}
			{disabled}
			class="text-sm text-primary hover:text-primary-hover disabled:opacity-50"
		>
			{allSelected ? 'Clear All' : 'Select All'}
		</button>
	</div>

	<div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
		{#each providers as provider}
			{@const isSelected = selected.includes(provider.id)}
			<button
				onclick={() => toggleProvider(provider.id)}
				{disabled}
				class="flex items-start gap-3 rounded-lg border p-3 text-left transition-colors {isSelected
					? 'border-primary bg-primary/10'
					: 'border-border hover:border-primary/50'} disabled:opacity-50"
			>
				<div
					class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border {isSelected
						? 'border-primary bg-primary'
						: 'border-border'}"
				>
					{#if isSelected}
						<svg class="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
							<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
						</svg>
					{/if}
				</div>
				<div class="min-w-0">
					<div class="font-medium text-text">{provider.name}</div>
					<div class="text-sm text-text-muted">
						{provider.model}
						{#if provider.isOpenSource}
							<span class="ml-1 rounded bg-success/20 px-1.5 py-0.5 text-xs text-success">Open Source</span>
						{/if}
					</div>
				</div>
			</button>
		{/each}
	</div>

	{#if providers.length === 0}
		<p class="text-text-muted">
			No providers configured. Add API keys to your <code>.env</code> file and restart the server.
		</p>
	{/if}
</div>
