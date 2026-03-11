<script lang="ts">
	let {
		onAudioReady,
		disabled = false
	}: {
		onAudioReady: (blob: Blob) => void;
		disabled?: boolean;
	} = $props();

	let isRecording = $state(false);
	let mediaRecorder: MediaRecorder | null = $state(null);
	let audioUrl = $state<string | null>(null);
	let recordingDuration = $state(0);
	let durationInterval: ReturnType<typeof setInterval> | null = null;

	async function startRecording() {
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			const recorder = new MediaRecorder(stream, { mimeType: getSupportedMimeType() });
			const chunks: Blob[] = [];

			recorder.ondataavailable = (e) => {
				if (e.data.size > 0) chunks.push(e.data);
			};

			recorder.onstop = () => {
				const blob = new Blob(chunks, { type: recorder.mimeType });
				stream.getTracks().forEach((t) => t.stop());
				setAudio(blob);
			};

			recorder.start();
			mediaRecorder = recorder;
			isRecording = true;
			recordingDuration = 0;
			durationInterval = setInterval(() => {
				recordingDuration++;
			}, 1000);
		} catch (err) {
			alert('Could not access microphone. Please grant permission and try again.');
		}
	}

	function stopRecording() {
		if (mediaRecorder && mediaRecorder.state !== 'inactive') {
			mediaRecorder.stop();
		}
		isRecording = false;
		if (durationInterval) {
			clearInterval(durationInterval);
			durationInterval = null;
		}
	}

	function handleFileUpload(e: Event) {
		const input = e.target as HTMLInputElement;
		const file = input.files?.[0];
		if (file) {
			setAudio(file);
		}
	}

	function setAudio(blob: Blob) {
		if (audioUrl) URL.revokeObjectURL(audioUrl);
		audioUrl = URL.createObjectURL(blob);
		onAudioReady(blob);
	}

	function getSupportedMimeType(): string {
		const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
		return types.find((t) => MediaRecorder.isTypeSupported(t)) ?? '';
	}

	function formatDuration(seconds: number): string {
		const m = Math.floor(seconds / 60);
		const s = seconds % 60;
		return `${m}:${s.toString().padStart(2, '0')}`;
	}
</script>

<div class="flex flex-col gap-4">
	<div class="flex items-center gap-3">
		{#if isRecording}
			<button
				onclick={stopRecording}
				{disabled}
				class="flex items-center gap-2 rounded-lg bg-error px-5 py-3 font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50"
			>
				<span class="inline-block h-3 w-3 rounded-sm bg-white"></span>
				Stop Recording ({formatDuration(recordingDuration)})
			</button>
		{:else}
			<button
				onclick={startRecording}
				{disabled}
				class="flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
			>
				<span class="inline-block h-3 w-3 rounded-full bg-white"></span>
				Record Audio
			</button>
		{/if}

		<span class="text-text-muted">or</span>

		<label
			class="cursor-pointer rounded-lg border border-border px-5 py-3 font-medium text-text transition-colors hover:bg-surface-alt"
			class:opacity-50={disabled}
		>
			Upload File
			<input
				type="file"
				accept="audio/*"
				onchange={handleFileUpload}
				class="hidden"
				{disabled}
			/>
		</label>
	</div>

	{#if audioUrl}
		<audio src={audioUrl} controls class="w-full max-w-md"></audio>
	{/if}
</div>
