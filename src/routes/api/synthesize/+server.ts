import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { getTTSProviderById, getConfiguredTTSProviders } from '$lib/server/tts-providers/registry.js';
import { fanOutSynthesize } from '$lib/server/synthesize.js';

const MAX_TEXT_LENGTH = 5000;

export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json().catch(() => null);

	if (!body || typeof body !== 'object') {
		return error(400, 'Invalid JSON body');
	}

	const { text, providers: providerIds } = body;

	if (typeof text !== 'string' || text.trim().length === 0) {
		return error(400, 'Missing or empty text');
	}

	if (text.length > MAX_TEXT_LENGTH) {
		return error(400, `Text exceeds maximum length of ${MAX_TEXT_LENGTH} characters`);
	}

	if (!Array.isArray(providerIds) || providerIds.length === 0) {
		return error(400, 'providers must be a non-empty array of provider IDs');
	}

	const configured = getConfiguredTTSProviders();
	const configuredIds = new Set(configured.map((p) => p.meta.id));
	const providers = providerIds
		.filter((id: string) => configuredIds.has(id))
		.map((id: string) => getTTSProviderById(id)!)
		.filter(Boolean);

	if (providers.length === 0) {
		return error(400, 'None of the requested providers are configured');
	}

	const results = await fanOutSynthesize(providers, text.trim());

	return json({ results });
};
