import type { SynthesisResult } from '$lib/types.js';
import type { TTSProvider } from './tts-providers/types.js';

export async function fanOutSynthesize(
	providers: TTSProvider[],
	text: string
): Promise<SynthesisResult[]> {
	const tasks = providers.map(async (provider): Promise<SynthesisResult> => {
		const start = performance.now();
		try {
			const output = await provider.synthesize({ text });
			const latencyMs = Math.round(performance.now() - start);
			return {
				providerId: provider.meta.id,
				providerName: provider.meta.name,
				status: 'success',
				audioBase64: output.audio.toString('base64'),
				mimeType: output.mimeType,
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
		return {
			providerId: 'unknown',
			providerName: 'Unknown',
			status: 'error' as const,
			latencyMs: 0,
			error: r.reason?.message ?? 'Unknown error'
		};
	});
}
