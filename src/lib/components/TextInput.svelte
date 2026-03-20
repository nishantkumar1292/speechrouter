<script lang="ts">
	let {
		value = $bindable(''),
		disabled = false,
		maxLength = 5000
	}: {
		value: string;
		disabled?: boolean;
		maxLength?: number;
	} = $props();

	let charCount = $derived(value.length);
</script>

<div class="flex flex-col gap-2">
	<h2 class="text-lg font-semibold text-text">Text Input</h2>
	<textarea
		bind:value
		{disabled}
		maxlength={maxLength}
		placeholder="Enter text to synthesize..."
		rows="4"
		class="w-full resize-y rounded-lg border border-border bg-surface p-3 text-text placeholder-text-muted transition-colors focus:border-primary focus:outline-none disabled:opacity-50"
	></textarea>
	<div class="text-right text-sm text-text-muted">
		{charCount.toLocaleString()} / {maxLength.toLocaleString()}
	</div>
</div>
