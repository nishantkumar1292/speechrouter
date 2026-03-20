import type { ProviderInfo } from '$lib/types.js';

export interface SynthesizeInput {
	text: string;
}

export interface SynthesizeOutput {
	audio: Buffer;
	mimeType: string;
}

export interface TTSProvider {
	meta: ProviderInfo;
	isConfigured(): boolean;
	synthesize(input: SynthesizeInput): Promise<SynthesizeOutput>;
}
