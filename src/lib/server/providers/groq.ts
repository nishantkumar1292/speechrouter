import { env } from '$env/dynamic/private';
import Groq from 'groq-sdk';
import type { STTProvider } from './types.js';

const provider: STTProvider = {
	meta: {
		id: 'groq-whisper',
		name: 'Groq (Whisper)',
		model: 'whisper-large-v3-turbo',
		vendor: 'Groq',
		isOpenSource: true
	},

	isConfigured: () => !!env.GROQ_API_KEY,

	async transcribe({ audio, mimeType }) {
		const client = new Groq({ apiKey: env.GROQ_API_KEY });
		const ext = mimeType.split('/')[1] ?? 'webm';
		const file = new File([audio], `audio.${ext}`, { type: mimeType });

		const result = await client.audio.transcriptions.create({
			model: 'whisper-large-v3-turbo',
			file
		});

		return { text: result.text };
	}
};

export default provider;
