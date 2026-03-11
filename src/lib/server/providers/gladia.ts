import { env } from '$env/dynamic/private';
import type { STTProvider } from './types.js';

const provider: STTProvider = {
	meta: {
		id: 'gladia-solaria',
		name: 'Gladia',
		model: 'solaria',
		vendor: 'Gladia',
		isOpenSource: false
	},

	isConfigured: () => !!env.GLADIA_API_KEY,

	async transcribe({ audio, mimeType }) {
		const ext = mimeType.split('/')[1] ?? 'webm';
		const form = new FormData();
		form.append('audio', new Blob([audio], { type: mimeType }), `audio.${ext}`);

		const uploadRes = await fetch('https://api.gladia.io/v2/upload', {
			method: 'POST',
			headers: { 'x-gladia-key': env.GLADIA_API_KEY },
			body: form
		});

		if (!uploadRes.ok) {
			throw new Error(`Gladia upload error ${uploadRes.status}: ${await uploadRes.text()}`);
		}

		const { audio_url } = await uploadRes.json();

		// Create transcription
		const transcriptRes = await fetch('https://api.gladia.io/v2/transcription', {
			method: 'POST',
			headers: {
				'x-gladia-key': env.GLADIA_API_KEY,
				'content-type': 'application/json'
			},
			body: JSON.stringify({ audio_url })
		});

		if (!transcriptRes.ok) {
			throw new Error(`Gladia transcription error ${transcriptRes.status}: ${await transcriptRes.text()}`);
		}

		const { id, result_url } = await transcriptRes.json();

		// Poll for completion
		while (true) {
			const pollRes = await fetch(result_url, {
				headers: { 'x-gladia-key': env.GLADIA_API_KEY }
			});
			const data = await pollRes.json();

			if (data.status === 'done') {
				const text = data.result?.transcription?.full_transcript ?? '';
				return { text, raw: data };
			}
			if (data.status === 'error') {
				throw new Error(`Gladia transcription failed: ${data.error_message ?? 'Unknown error'}`);
			}

			await new Promise((r) => setTimeout(r, 1000));
		}
	}
};

export default provider;
