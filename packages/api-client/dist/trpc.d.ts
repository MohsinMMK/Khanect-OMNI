import type { AnyRouter } from '@trpc/server';
export declare const TRPC_ENDPOINT_PATH = "/api/trpc";
export interface CreateApiTrpcClientOptions {
    baseUrl: string;
    getAuthToken?: (() => Promise<string | null> | string | null) | undefined;
    headers?: Record<string, string> | undefined;
    enableLoggerLink?: boolean | undefined;
}
export declare function buildTrpcUrl(baseUrl: string, endpoint?: string): string;
export declare function createApiTrpcProxyClient<TRouter extends AnyRouter>({ baseUrl, getAuthToken, headers, enableLoggerLink, }: CreateApiTrpcClientOptions): import("@trpc/client").TRPCClient<TRouter>;
