import { env } from '$env/dynamic/private';
import {
	TranscribeStreamingClient,
	StartStreamTranscriptionCommand
} from '@aws-sdk/client-transcribe-streaming';
import type { STTProvider } from './types.js';

const provider: STTProvider = {
	meta: {
		id: 'aws-transcribe',
		name: 'AWS Transcribe',
		model: 'default',
		vendor: 'Amazon',
		isOpenSource: false
	},

	isConfigured: () => !!env.AWS_ACCESS_KEY_ID && !!env.AWS_SECRET_ACCESS_KEY && !!env.AWS_REGION,

	async transcribe({ audio, mimeType, languageCode }) {
		const client = new TranscribeStreamingClient({
			region: env.AWS_REGION,
			credentials: {
				accessKeyId: env.AWS_ACCESS_KEY_ID,
				secretAccessKey: env.AWS_SECRET_ACCESS_KEY
			}
		});

		const mediaEncoding = mimeToAwsEncoding(mimeType);

		async function* audioStream() {
			yield { AudioEvent: { AudioChunk: new Uint8Array(audio) } };
		}

		const command = new StartStreamTranscriptionCommand({
			LanguageCode: (languageCode ?? 'en-US') as 'en-US',
			MediaEncoding: mediaEncoding,
			MediaSampleRateHertz: 48000,
			AudioStream: audioStream()
		});

		const response = await client.send(command);
		const transcripts: string[] = [];

		if (response.TranscriptResultStream) {
			for await (const event of response.TranscriptResultStream) {
				if (event.TranscriptEvent?.Transcript?.Results) {
					for (const result of event.TranscriptEvent.Transcript.Results) {
						if (!result.IsPartial && result.Alternatives?.[0]?.Transcript) {
							transcripts.push(result.Alternatives[0].Transcript);
						}
					}
				}
			}
		}

		return { text: transcripts.join(' ') };
	}
};

function mimeToAwsEncoding(mime: string): 'pcm' | 'ogg-opus' | 'flac' {
	if (mime.includes('ogg') || mime.includes('webm')) return 'ogg-opus';
	if (mime.includes('flac')) return 'flac';
	return 'pcm';
}

export default provider;
