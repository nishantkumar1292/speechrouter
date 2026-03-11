import { env } from '$env/dynamic/private';
import OpenAI from 'openai';
import type { STTProvider } from './types.js';

const provider: STTProvider = {
	meta: {
		id: 'openai-whisper',
		name: 'OpenAI Whisper',
		model: 'whisper-1',
		vendor: 'OpenAI',
		isOpenSource: true
	},

	isConfigured: () => !!env.OPENAI_API_KEY,

	async transcribe({ audio, mimeType }) {
		const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
		const file = new File([audio], `audio.${extensionFromMime(mimeType)}`, { type: mimeType });

		const result = await client.audio.transcriptions.create({
			model: 'whisper-1',
			file
		});

		return { text: result.text };
	}
};

function extensionFromMime(mime: string): string {
	const map: Record<string, string> = {
		'audio/webm': 'webm',
		'audio/wav': 'wav',
		'audio/mpeg': 'mp3',
		'audio/mp4': 'mp4',
		'audio/ogg': 'ogg',
		'audio/flac': 'flac'
	};
	return map[mime] ?? 'webm';
}

export default provider;
