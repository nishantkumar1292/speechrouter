import type { STTProvider } from './types.js';
import openaiWhisper from './openai-whisper.js';
import openaiGpt4o from './openai-gpt4o.js';
import deepgram from './deepgram.js';
import assemblyai from './assemblyai.js';
import google from './google.js';
import azure from './azure.js';
import aws from './aws.js';
import groq from './groq.js';
import elevenlabs from './elevenlabs.js';
import gladia from './gladia.js';
import sarvam from './sarvam.js';

/** All known providers. Order determines default display order. */
export const allProviders: STTProvider[] = [
	openaiWhisper,
	openaiGpt4o,
	deepgram,
	assemblyai,
	google,
	azure,
	aws,
	groq,
	elevenlabs,
	gladia,
	sarvam
];

/** Only providers whose API keys are set */
export function getConfiguredProviders(): STTProvider[] {
	return allProviders.filter((p) => p.isConfigured());
}

/** Look up a provider by id */
export function getProviderById(id: string): STTProvider | undefined {
	return allProviders.find((p) => p.meta.id === id);
}
