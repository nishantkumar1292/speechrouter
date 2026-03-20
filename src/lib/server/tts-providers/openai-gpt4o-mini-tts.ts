import { env } from '$env/dynamic/private';
import OpenAI from 'openai';
import type { TTSProvider } from './types.js';

const provider: TTSProvider = {
	meta: {
		id: 'openai-gpt4o-mini-tts',
		name: 'OpenAI GPT-4o Mini TTS',
		model: 'gpt-4o-mini-tts',
		vendor: 'OpenAI',
		isOpenSource: false
	},

	isConfigured: () => !!env.OPENAI_API_KEY,

	async synthesize({ text }) {
		const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

		const response = await client.audio.speech.create({
			model: 'gpt-4o-mini-tts',
			voice: 'alloy',
			input: text,
			response_format: 'mp3'
		});

		const buffer = Buffer.from(await response.arrayBuffer());
		return { audio: buffer, mimeType: 'audio/mpeg' };
	}
};

export default provider;
