import type { PageServerLoad } from './$types.js';
import { getConfiguredProviders } from '$lib/server/providers/registry.js';

export const load: PageServerLoad = async () => {
	const providers = getConfiguredProviders().map((p) => p.meta);
	return { providers };
};
