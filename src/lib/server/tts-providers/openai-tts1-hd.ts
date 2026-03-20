import { env } from '$env/dynamic/private';
import OpenAI from 'openai';
import type { TTSProvider } from './types.js';

const provider: TTSProvider = {
	meta: {
		id: 'openai-tts1-hd',
		name: 'OpenAI TTS-1 HD',
		model: 'tts-1-hd',
		vendor: 'OpenAI',
		isOpenSource: false
	},

	isConfigured: () => !!env.OPENAI_API_KEY,

	async synthesize({ text }) {
		const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

		const response = await client.audio.speech.create({
			model: 'tts-1-hd',
			voice: 'alloy',
			input: text,
			response_format: 'mp3'
		});

		const buffer = Buffer.from(await response.arrayBuffer());
		return { audio: buffer, mimeType: 'audio/mpeg' };
	}
};

export default provider;
