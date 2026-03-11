import { env } from '$env/dynamic/private';
import type { STTProvider } from './types.js';

const provider: STTProvider = {
	meta: {
		id: 'elevenlabs-scribe',
		name: 'ElevenLabs Scribe',
		model: 'scribe_v2',
		vendor: 'ElevenLabs',
		isOpenSource: false
	},

	isConfigured: () => !!env.ELEVENLABS_API_KEY,

	async transcribe({ audio, mimeType }) {
		const ext = mimeType.split('/')[1] ?? 'webm';
		const form = new FormData();
		form.append('file', new Blob([audio], { type: mimeType }), `audio.${ext}`);
		form.append('model_id', 'scribe_v2');

		const res = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
			method: 'POST',
			headers: { 'xi-api-key': env.ELEVENLABS_API_KEY },
			body: form
		});

		if (!res.ok) {
			const body = await res.text();
			throw new Error(`ElevenLabs API error ${res.status}: ${body}`);
		}

		const data = await res.json();
		return { text: data.text ?? '', raw: data };
	}
};

export default provider;
