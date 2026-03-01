import { createTRPCProxyClient, httpBatchLink, loggerLink } from '@trpc/client';
export const TRPC_ENDPOINT_PATH = '/api/trpc';
export function buildTrpcUrl(baseUrl, endpoint = TRPC_ENDPOINT_PATH) {
    return new URL(endpoint, baseUrl).toString();
}
export function createApiTrpcProxyClient({ baseUrl, getAuthToken, headers, enableLoggerLink = false, }) {
    const links = [];
    if (enableLoggerLink) {
        links.push(loggerLink());
    }
    links.push(httpBatchLink({
        url: buildTrpcUrl(baseUrl),
        async headers() {
            const resolvedHeaders = { ...(headers ?? {}) };
            const token = await getAuthToken?.();
            if (token) {
                resolvedHeaders.authorization = `Bearer ${token}`;
            }
            return resolvedHeaders;
        },
    }));
    return createTRPCProxyClient({ links });
}
