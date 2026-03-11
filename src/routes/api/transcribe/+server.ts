import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { getProviderById, getConfiguredProviders } from '$lib/server/providers/registry.js';
import { fanOutTranscribe } from '$lib/server/transcribe.js';

export const POST: RequestHandler = async ({ request }) => {
	const formData = await request.formData();
	const audioFile = formData.get('audio');
	const providersJson = formData.get('providers');

	if (!(audioFile instanceof File)) {
		return error(400, 'Missing audio file');
	}
	if (typeof providersJson !== 'string') {
		return error(400, 'Missing providers list');
	}

	let providerIds: string[];
	try {
		providerIds = JSON.parse(providersJson);
		if (!Array.isArray(providerIds) || providerIds.length === 0) {
			return error(400, 'providers must be a non-empty array of provider IDs');
		}
	} catch {
		return error(400, 'Invalid providers JSON');
	}

	const configured = getConfiguredProviders();
	const configuredIds = new Set(configured.map((p) => p.meta.id));
	const providers = providerIds
		.filter((id) => configuredIds.has(id))
		.map((id) => getProviderById(id)!)
		.filter(Boolean);

	if (providers.length === 0) {
		return error(400, 'None of the requested providers are configured');
	}

	const buffer = Buffer.from(await audioFile.arrayBuffer());
	// Strip codec params (e.g. "audio/webm;codecs=opus" → "audio/webm")
	const mimeType = (audioFile.type || 'audio/webm').split(';')[0].trim();

	const results = await fanOutTranscribe(providers, buffer, mimeType);

	return json({ results });
};
