import type { ProviderInfo } from '$lib/types.js';

export interface TranscribeInput {
	audio: Buffer;
	mimeType: string;
	languageCode?: string;
}

export interface TranscribeOutput {
	text: string;
	confidence?: number;
	durationMs?: number;
	raw?: unknown;
}

export interface STTProvider {
	meta: ProviderInfo;
	isConfigured(): boolean;
	transcribe(input: TranscribeInput): Promise<TranscribeOutput>;
}
