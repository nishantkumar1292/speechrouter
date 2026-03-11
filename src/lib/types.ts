/** Metadata exposed to the client about a provider */
export interface ProviderInfo {
	id: string;
	name: string;
	model: string;
	vendor: string;
	isOpenSource: boolean;
}

/** Result of a single transcription attempt */
export interface TranscriptionResult {
	providerId: string;
	providerName: string;
	status: 'success' | 'error';
	text?: string;
	confidence?: number;
	latencyMs: number;
	error?: string;
}

/** Response from POST /api/transcribe */
export interface TranscribeResponse {
	results: TranscriptionResult[];
}
