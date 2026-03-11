import { env } from '$env/dynamic/private';
import type { STTProvider } from './types.js';

const provider: STTProvider = {
	meta: {
		id: 'azure-speech',
		name: 'Azure Speech',
		model: 'latest',
		vendor: 'Microsoft',
		isOpenSource: false
	},

	isConfigured: () => !!env.AZURE_SPEECH_KEY && !!env.AZURE_SPEECH_REGION,

	async transcribe({ audio, mimeType, languageCode }) {
		const region = env.AZURE_SPEECH_REGION;
		const lang = languageCode ?? 'en-US';
		const url = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${lang}&format=detailed`;

		const res = await fetch(url, {
			method: 'POST',
			headers: {
				'Ocp-Apim-Subscription-Key': env.AZURE_SPEECH_KEY,
				'Content-Type': mimeType === 'audio/wav' ? 'audio/wav' : 'audio/webm'
			},
			body: audio
		});

		if (!res.ok) {
			throw new Error(`Azure Speech error ${res.status}: ${await res.text()}`);
		}

		const data = await res.json();
		const best = data.NBest?.[0];

		return {
			text: data.DisplayText ?? best?.Display ?? '',
			confidence: best?.Confidence,
			raw: data
		};
	}
};

export default provider;
