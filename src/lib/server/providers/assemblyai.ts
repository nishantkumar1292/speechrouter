import { env } from '$env/dynamic/private';
import type { STTProvider } from './types.js';

const provider: STTProvider = {
	meta: {
		id: 'assemblyai-best',
		name: 'AssemblyAI',
		model: 'best',
		vendor: 'AssemblyAI',
		isOpenSource: false
	},

	isConfigured: () => !!env.ASSEMBLYAI_API_KEY,

	async transcribe({ audio, mimeType }) {
		const apiKey = env.ASSEMBLYAI_API_KEY;
		if (!apiKey) throw new Error('ASSEMBLYAI_API_KEY is not set');

		const uploadRes = await fetch('https://api.assemblyai.com/v2/upload', {
			method: 'POST',
			headers: {
				authorization: apiKey,
				'content-type': mimeType
			},
			body: new Uint8Array(audio)
		});

		if (!uploadRes.ok) {
			throw new Error(`AssemblyAI upload error ${uploadRes.status}: ${await uploadRes.text()}`);
		}

		const { upload_url } = await uploadRes.json();

		// Create transcription
		const transcriptRes = await fetch('https://api.assemblyai.com/v2/transcript', {
			method: 'POST',
			headers: {
				authorization: apiKey,
				'content-type': 'application/json'
			},
			body: JSON.stringify({ audio_url: upload_url })
		});

		if (!transcriptRes.ok) {
			throw new Error(`AssemblyAI transcript error ${transcriptRes.status}: ${await transcriptRes.text()}`);
		}

		const { id } = await transcriptRes.json();

		// Poll for completion
		const pollUrl = `https://api.assemblyai.com/v2/transcript/${id}`;
		while (true) {
			const pollRes = await fetch(pollUrl, {
				headers: { authorization: apiKey }
			});
			const data = await pollRes.json();

			if (data.status === 'completed') {
				return { text: data.text ?? '', confidence: data.confidence };
			}
			if (data.status === 'error') {
				throw new Error(`AssemblyAI transcription failed: ${data.error}`);
			}

			await new Promise((r) => setTimeout(r, 1000));
		}
	}
};

export default provider;
