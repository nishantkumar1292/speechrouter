import { env } from '$env/dynamic/private';
import type { TTSProvider } from './types.js';

const provider: TTSProvider = {
	meta: {
		id: 'deepgram-aura',
		name: 'Deepgram Aura',
		model: 'aura-asteria-en',
		vendor: 'Deepgram',
		isOpenSource: false
	},

	isConfigured: () => !!env.DEEPGRAM_API_KEY,

	async synthesize({ text }) {
		const res = await fetch(
			`https://api.deepgram.com/v1/speak?model=aura-asteria-en`,
			{
				method: 'POST',
				headers: {
					Authorization: `Token ${env.DEEPGRAM_API_KEY}`,
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ text })
			}
		);

		if (!res.ok) {
			const body = await res.text();
			throw new Error(`Deepgram TTS API error ${res.status}: ${body}`);
		}

		const buffer = Buffer.from(await res.arrayBuffer());
		return { audio: buffer, mimeType: 'audio/mpeg' };
	}
};

export default provider;
