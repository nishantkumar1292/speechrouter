import { env } from '$env/dynamic/private';
import OpenAI from 'openai';
import type { STTProvider } from './types.js';

const provider: STTProvider = {
	meta: {
		id: 'openai-gpt4o-transcribe',
		name: 'OpenAI GPT-4o Transcribe',
		model: 'gpt-4o-transcribe',
		vendor: 'OpenAI',
		isOpenSource: false
	},

	isConfigured: () => !!env.OPENAI_API_KEY,

	async transcribe({ audio, mimeType }) {
		const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
		const ext = mimeType.split('/')[1] ?? 'webm';
		const file = new File([audio], `audio.${ext}`, { type: mimeType });

		const result = await client.audio.transcriptions.create({
			model: 'gpt-4o-transcribe',
			file
		});

		return { text: result.text };
	}
};

export default provider;
