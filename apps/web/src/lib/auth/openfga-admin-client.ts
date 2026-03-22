import type { AuthorizationDecision } from '@/lib/auth/openfga'

export interface OpenFgaTupleKey {
  user: string
  relation: string
  object: string
}

interface OpenFgaReadResponse {
  tuples?: Array<{ key?: OpenFgaTupleKey; tuple_key?: OpenFgaTupleKey }>
  continuation_token?: string
}

interface OpenFgaWriteResponse {
  written_at?: string
}

interface OpenFgaAdminConfig {
  apiUrl: string
  storeId: string
  authorizationModelId: string
  apiToken: string | null
}

export interface OpenFgaTupleFilter {
  user?: string
  relation?: string
  object?: string
}

export interface OpenFgaTupleDiff {
  writes: OpenFgaTupleKey[]
  deletes: OpenFgaTupleKey[]
}

export function getOpenFgaAdminConfig(): OpenFgaAdminConfig {
  const apiUrl = process.env.OPENFGA_API_URL?.trim()
  const storeId = process.env.OPENFGA_STORE_ID?.trim()
  const authorizationModelId = process.env.OPENFGA_AUTHORIZATION_MODEL_ID?.trim()
  const apiToken = process.env.OPENFGA_API_TOKEN?.trim() ?? null

  const missingKeys = [
    ['OPENFGA_API_URL', apiUrl],
    ['OPENFGA_STORE_ID', storeId],
    ['OPENFGA_AUTHORIZATION_MODEL_ID', authorizationModelId],
  ].filter(([, value]) => !value)

  if (missingKeys.length > 0) {
    throw new Error(
      `Missing required OpenFGA admin configuration: ${missingKeys.map(([key]) => key).join(', ')}`
    )
  }

  return {
    apiUrl: apiUrl as string,
    storeId: storeId as string,
    authorizationModelId: authorizationModelId as string,
    apiToken,
  }
}

function normalizeTupleKey(tupleKey: OpenFgaTupleKey): OpenFgaTupleKey {
  return {
    user: tupleKey.user.trim(),
    relation: tupleKey.relation.trim(),
    object: tupleKey.object.trim(),
  }
}

export function serializeTupleKey(tupleKey: OpenFgaTupleKey): string {
  const normalized = normalizeTupleKey(tupleKey)
  return `${normalized.user}|${normalized.relation}|${normalized.object}`
}

export function dedupeTupleKeys(tupleKeys: readonly OpenFgaTupleKey[]): OpenFgaTupleKey[] {
  const deduped = new Map<string, OpenFgaTupleKey>()

  for (const tupleKey of tupleKeys) {
    const normalized = normalizeTupleKey(tupleKey)
    deduped.set(serializeTupleKey(normalized), normalized)
  }

  return Array.from(deduped.values())
}

export function diffTupleKeys(
  currentTupleKeys: readonly OpenFgaTupleKey[],
  desiredTupleKeys: readonly OpenFgaTupleKey[]
): OpenFgaTupleDiff {
  const currentByKey = new Map(
    dedupeTupleKeys(currentTupleKeys).map((tupleKey) => [serializeTupleKey(tupleKey), tupleKey])
  )
  const desiredByKey = new Map(
    dedupeTupleKeys(desiredTupleKeys).map((tupleKey) => [serializeTupleKey(tupleKey), tupleKey])
  )

  const writes = Array.from(desiredByKey.entries())
    .filter(([key]) => !currentByKey.has(key))
    .map(([, tupleKey]) => tupleKey)

  const deletes = Array.from(currentByKey.entries())
    .filter(([key]) => !desiredByKey.has(key))
    .map(([, tupleKey]) => tupleKey)

  return { writes, deletes }
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`OpenFGA admin request failed with status ${response.status}`)
  }

  return (await response.json()) as T
}

export class OpenFgaAdminClient {
  private readonly config: OpenFgaAdminConfig

  constructor(config: OpenFgaAdminConfig = getOpenFgaAdminConfig()) {
    this.config = config
  }

  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    if (this.config.apiToken) {
      headers.Authorization = `Bearer ${this.config.apiToken}`
    }

    return headers
  }

  private buildStoreUrl(pathname: string): string {
    const baseUrl = this.config.apiUrl.replace(/\/+$/, '')
    return `${baseUrl}/stores/${this.config.storeId}${pathname}`
  }

  async readTuples(filter: OpenFgaTupleFilter = {}): Promise<OpenFgaTupleKey[]> {
    let continuationToken: string | undefined
    const tupleKeys: OpenFgaTupleKey[] = []

    do {
      const response = await fetch(this.buildStoreUrl('/read'), {
        method: 'POST',
        headers: this.buildHeaders(),
        cache: 'no-store',
        body: JSON.stringify({
          authorization_model_id: this.config.authorizationModelId,
          tuple_key: filter,
          continuation_token: continuationToken,
          page_size: 100,
        }),
      })

      const payload = await parseJsonResponse<OpenFgaReadResponse>(response)
      const tuples = payload.tuples ?? []
      for (const tuple of tuples) {
        const tupleKey = tuple.key ?? tuple.tuple_key
        if (tupleKey) {
          tupleKeys.push(normalizeTupleKey(tupleKey))
        }
      }

      continuationToken = payload.continuation_token?.trim() || undefined
    } while (continuationToken)

    return dedupeTupleKeys(tupleKeys)
  }

  async writeTuples(diff: OpenFgaTupleDiff): Promise<OpenFgaWriteResponse | null> {
    const writes = dedupeTupleKeys(diff.writes)
    const deletes = dedupeTupleKeys(diff.deletes)

    if (writes.length === 0 && deletes.length === 0) {
      return null
    }

    const response = await fetch(this.buildStoreUrl('/write'), {
      method: 'POST',
      headers: this.buildHeaders(),
      cache: 'no-store',
      body: JSON.stringify({
        authorization_model_id: this.config.authorizationModelId,
        writes: { tuple_keys: writes },
        deletes: { tuple_keys: deletes },
      }),
    })

    return parseJsonResponse<OpenFgaWriteResponse>(response)
  }

  async readTupleGraphForObject(object: string): Promise<OpenFgaTupleKey[]> {
    const [objectTuples, userTuples] = await Promise.all([
      this.readTuples({ object }),
      this.readTuples({ user: object }),
    ])

    return dedupeTupleKeys([...objectTuples, ...userTuples])
  }

  async replaceTuplesForObject(
    object: string,
    desiredTupleKeys: readonly OpenFgaTupleKey[]
  ): Promise<OpenFgaTupleDiff> {
    const currentTupleKeys = await this.readTupleGraphForObject(object)
    const diff = diffTupleKeys(currentTupleKeys, desiredTupleKeys)
    await this.writeTuples(diff)
    return diff
  }
}

export function summarizeTupleDecision(
  decision: AuthorizationDecision | null | undefined
): string | null {
  if (!decision) return null
  return `${decision.source}:${decision.mode}:${decision.reason ?? 'allowed'}`
}
