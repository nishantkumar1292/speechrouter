import type { PageServerLoad } from './$types.js';
import { getConfiguredTTSProviders } from '$lib/server/tts-providers/registry.js';

export const load: PageServerLoad = async () => {
	const providers = getConfiguredTTSProviders().map((p) => p.meta);
	return { providers };
};
