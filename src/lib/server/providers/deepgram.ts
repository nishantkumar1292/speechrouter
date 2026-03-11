import { env } from '$env/dynamic/private';
import { createClient } from '@deepgram/sdk';
import type { STTProvider } from './types.js';

const provider: STTProvider = {
	meta: {
		id: 'deepgram-nova3',
		name: 'Deepgram Nova-3',
		model: 'nova-3',
		vendor: 'Deepgram',
		isOpenSource: false
	},

	isConfigured: () => !!env.DEEPGRAM_API_KEY,

	async transcribe({ audio, mimeType }) {
		const client = createClient(env.DEEPGRAM_API_KEY);

		const { result } = await client.listen.prerecorded.transcribeFile(audio, {
			model: 'nova-3',
			smart_format: true,
			mimetype: mimeType
		});

		const transcript = result?.results?.channels?.[0]?.alternatives?.[0];

		return {
			text: transcript?.transcript ?? '',
			confidence: transcript?.confidence
		};
	}
};

export default provider;
