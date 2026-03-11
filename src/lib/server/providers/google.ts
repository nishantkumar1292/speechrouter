import { env } from '$env/dynamic/private';
import { GoogleAuth } from 'google-auth-library';
import type { STTProvider } from './types.js';

const provider: STTProvider = {
	meta: {
		id: 'google-stt',
		name: 'Google Cloud STT',
		model: 'latest_long',
		vendor: 'Google',
		isOpenSource: false
	},

	isConfigured: () => !!env.GOOGLE_APPLICATION_CREDENTIALS,

	async transcribe({ audio, mimeType, languageCode }) {
		const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
		const client = await auth.getClient();
		const token = await client.getAccessToken();

		const encoding = mimeTypeToEncoding(mimeType);
		const body = {
			config: {
				encoding,
				languageCode: languageCode ?? 'en-US',
				model: 'latest_long',
				enableAutomaticPunctuation: true
			},
			audio: {
				content: audio.toString('base64')
			}
		};

		const res = await fetch('https://speech.googleapis.com/v1/speech:recognize', {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token.token}`,
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(body)
		});

		if (!res.ok) {
			throw new Error(`Google STT error ${res.status}: ${await res.text()}`);
		}

		const data = await res.json();
		const result = data.results?.[0]?.alternatives?.[0];

		return {
			text: result?.transcript ?? '',
			confidence: result?.confidence,
			raw: data
		};
	}
};

function mimeTypeToEncoding(mime: string): string {
	const map: Record<string, string> = {
		'audio/webm': 'WEBM_OPUS',
		'audio/ogg': 'OGG_OPUS',
		'audio/wav': 'LINEAR16',
		'audio/flac': 'FLAC',
		'audio/mpeg': 'MP3',
		'audio/mp4': 'MP3'
	};
	return map[mime] ?? 'WEBM_OPUS';
}

export default provider;
