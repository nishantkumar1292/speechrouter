import { env } from '$env/dynamic/private';
import type { TTSProvider } from './types.js';

// Default voice: "Rachel" — ElevenLabs premade voice
const VOICE_ID = '21m00Tcm4TlvDq8ikWAM';

const provider: TTSProvider = {
	meta: {
		id: 'elevenlabs-multilingual-v2',
		name: 'ElevenLabs Multilingual v2',
		model: 'eleven_multilingual_v2',
		vendor: 'ElevenLabs',
		isOpenSource: false
	},

	isConfigured: () => !!env.ELEVENLABS_API_KEY,

	async synthesize({ text }) {
		const res = await fetch(
			`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
			{
				method: 'POST',
				headers: {
					'xi-api-key': env.ELEVENLABS_API_KEY!,
					'Content-Type': 'application/json',
					Accept: 'audio/mpeg'
				},
				body: JSON.stringify({
					text,
					model_id: 'eleven_multilingual_v2',
					voice_settings: {
						stability: 0.5,
						similarity_boost: 0.75
					}
				})
			}
		);

		if (!res.ok) {
			const body = await res.text();
			throw new Error(`ElevenLabs TTS API error ${res.status}: ${body}`);
		}

		const buffer = Buffer.from(await res.arrayBuffer());
		return { audio: buffer, mimeType: 'audio/mpeg' };
	}
};

export default provider;
