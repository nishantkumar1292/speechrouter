import type { TTSProvider } from './types.js';
import openaiTts1 from './openai-tts1.js';
import openaiTts1Hd from './openai-tts1-hd.js';
import openaiGpt4oMiniTts from './openai-gpt4o-mini-tts.js';
import elevenlabsMultilingualV2 from './elevenlabs-multilingual-v2.js';
import deepgramAura from './deepgram-aura.js';

/** All known TTS providers. Order determines default display order. */
export const allTTSProviders: TTSProvider[] = [
	openaiTts1,
	openaiTts1Hd,
	openaiGpt4oMiniTts,
	elevenlabsMultilingualV2,
	deepgramAura
];

/** Only providers whose API keys are set */
export function getConfiguredTTSProviders(): TTSProvider[] {
	return allTTSProviders.filter((p) => p.isConfigured());
}

/** Look up a TTS provider by id */
export function getTTSProviderById(id: string): TTSProvider | undefined {
	return allTTSProviders.find((p) => p.meta.id === id);
}
