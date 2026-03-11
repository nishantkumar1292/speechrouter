<script lang="ts">
	import AudioRecorder from '$lib/components/AudioRecorder.svelte';
	import ModelSelector from '$lib/components/ModelSelector.svelte';
	import ResultsPanel from '$lib/components/ResultsPanel.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import type { TranscribeResponse, TranscriptionResult } from '$lib/types.js';

	let { data } = $props();

	let audioBlob = $state<Blob | null>(null);
	let selectedProviders = $state<string[]>([]);
	let results = $state<TranscriptionResult[]>([]);
	let isLoading = $state(false);
	let errorMessage = $state<string | null>(null);

	let canTranscribe = $derived(audioBlob !== null && selectedProviders.length > 0 && !isLoading);

	function handleAudioReady(blob: Blob) {
		audioBlob = blob;
		results = [];
		errorMessage = null;
	}

	async function transcribe() {
		if (!audioBlob || selectedProviders.length === 0) return;

		isLoading = true;
		results = [];
		errorMessage = null;

		try {
			const formData = new FormData();
			formData.append('audio', audioBlob, 'audio.webm');
			formData.append('providers', JSON.stringify(selectedProviders));

			const res = await fetch('/api/transcribe', {
				method: 'POST',
				body: formData
			});

			if (!res.ok) {
				const body = await res.json().catch(() => ({ message: res.statusText }));
				throw new Error(body.message || `HTTP ${res.status}`);
			}

			const data: TranscribeResponse = await res.json();
			results = data.results;
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Something went wrong';
		} finally {
			isLoading = false;
		}
	}
</script>

<div class="mx-auto min-h-screen max-w-4xl bg-surface px-4 py-8 text-text sm:px-6">
	<header class="mb-8 flex items-start justify-between">
		<div>
			<h1 class="text-3xl font-bold">SpeechRouter</h1>
			<p class="mt-1 text-text-muted">Compare speech-to-text models side by side</p>
		</div>
		<ThemeToggle />
	</header>

	<main class="flex flex-col gap-8">
		<!-- Step 1: Audio Input -->
		<section>
			<AudioRecorder onAudioReady={handleAudioReady} disabled={isLoading} />
		</section>

		<!-- Step 2: Model Selection -->
		<section>
			<ModelSelector providers={data.providers} bind:selected={selectedProviders} disabled={isLoading} />
		</section>

		<!-- Transcribe Button -->
		<section>
			<button
				onclick={transcribe}
				disabled={!canTranscribe}
				class="rounded-lg bg-primary px-8 py-3 text-lg font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
			>
				{isLoading ? 'Transcribing...' : 'Transcribe'}
			</button>

			{#if errorMessage}
				<p class="mt-2 text-error">{errorMessage}</p>
			{/if}
		</section>

		<!-- Step 3: Results -->
		<section>
			<ResultsPanel {results} {isLoading} />
		</section>
	</main>

	<footer class="mt-12 border-t border-border pt-6 text-center text-sm text-text-muted">
		<p>SpeechRouter — Open source STT model comparison tool</p>
	</footer>
</div>
