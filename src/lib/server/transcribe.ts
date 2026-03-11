import type { TranscriptionResult } from '$lib/types.js';
import type { STTProvider } from './providers/types.js';

export async function fanOutTranscribe(
	providers: STTProvider[],
	audio: Buffer,
	mimeType: string,
	languageCode?: string
): Promise<TranscriptionResult[]> {
	const tasks = providers.map(async (provider): Promise<TranscriptionResult> => {
		const start = performance.now();
		try {
			const output = await provider.transcribe({ audio, mimeType, languageCode });
			const latencyMs = Math.round(performance.now() - start);
			return {
				providerId: provider.meta.id,
				providerName: provider.meta.name,
				status: 'success',
				text: output.text,
				confidence: output.confidence,
				latencyMs
			};
		} catch (err) {
			const latencyMs = Math.round(performance.now() - start);
			return {
				providerId: provider.meta.id,
				providerName: provider.meta.name,
				status: 'error',
				latencyMs,
				error: err instanceof Error ? err.message : String(err)
			};
		}
	});

	const results = await Promise.allSettled(tasks);
	return results.map((r) => {
		if (r.status === 'fulfilled') return r.value;
		// Should not happen since we catch inside, but just in case
		return {
			providerId: 'unknown',
			providerName: 'Unknown',
			status: 'error' as const,
			latencyMs: 0,
			error: r.reason?.message ?? 'Unknown error'
		};
	});
}
