import { env } from '$env/dynamic/private';
import type { STTProvider } from './types.js';

const provider: STTProvider = {
	meta: {
		id: 'sarvam-saaras',
		name: 'Sarvam Saaras',
		model: 'saaras:v3',
		vendor: 'Sarvam AI',
		isOpenSource: false
	},

	isConfigured: () => !!env.SARVAM_API_KEY,

	async transcribe({ audio, mimeType }) {
		const ext = mimeType.split('/')[1] ?? 'webm';
		const form = new FormData();
		form.append('file', new Blob([audio], { type: mimeType }), `audio.${ext}`);
		form.append('model', 'saaras:v3');
		form.append('language_code', 'unknown');

		const res = await fetch('https://api.sarvam.ai/speech-to-text', {
			method: 'POST',
			headers: { 'api-subscription-key': env.SARVAM_API_KEY },
			body: form
		});

		if (!res.ok) {
			const body = await res.text();
			throw new Error(`Sarvam API error ${res.status}: ${body}`);
		}

		const data = await res.json();
		return {
			text: data.transcript ?? '',
			raw: data
		};
	}
};

export default provider;
