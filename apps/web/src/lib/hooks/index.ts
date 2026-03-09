/**
 * Custom React Hooks
 * 
 * Reusable hooks following shadcn/ui patterns and best practices.
 */

export {
  useSmartQuery,
  invalidateQuery,
  clearQueryCache,
  type QueryOptions,
  type QueryState,
} from "./use-smart-query"

export { useMediaQuery } from "./use-media-query"
export { useDebounce } from "./use-debounce"
export { useLocalStorage } from "./use-local-storage"
