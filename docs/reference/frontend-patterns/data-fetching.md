# Data Fetching

> Smart data fetching with automatic caching.

## useSmartQuery Hook

```typescript
import { useSmartQuery, invalidateQuery } from '@/lib/hooks/use-smart-query'

function PatientList() {
  const { data, isLoading, error, refetch } = useSmartQuery({
    queryFn: () => fetchPatients(),
    cacheKey: 'patients-list',
    cacheTime: 5 * 60 * 1000,  // 5 minutes
    staleTime: 30 * 1000,      // 30 seconds
    retryCount: 3,
    onSuccess: (data) => console.log('Loaded:', data),
  })
  
  if (isLoading) return <Skeleton />
  if (error) return <Error message={error.message} />
  
  return <List data={data} />
}

// Invalidate cache elsewhere
invalidateQuery('patients-list')
```

## Features

- ✅ **Automatic caching** - TTL-based cache with configurable duration
- ✅ **Request deduplication** - Same key = single request
- ✅ **Retry with exponential backoff** - Auto-retry failed requests
- ✅ **Window focus refetch** - Refresh when user returns
- ✅ **Online/offline handling** - Pause/resume based on connectivity
- ✅ **AbortController cleanup** - Cancel in-flight requests on unmount

## Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `queryFn` | `() => Promise<T>` | required | Data fetching function |
| `cacheKey` | `string` | required | Unique cache identifier |
| `cacheTime` | `number` | `5 * 60 * 1000` | Cache TTL in ms |
| `staleTime` | `number` | `30 * 1000` | Time before refetch |
| `retryCount` | `number` | `3` | Retry attempts |
| `enabled` | `boolean` | `true` | Enable/disable query |
| `onSuccess` | `(data: T) => void` | - | Success callback |
| `onError` | `(error: Error) => void` | - | Error callback |

## Prefetching

```typescript
import { prefetchQuery } from '@/lib/hooks/use-smart-query'

// Prefetch on route hover
onRouteHover={() => prefetchQuery('dashboard-stats', fetchStats)}
```

## Related Hooks

```typescript
import {
  useSmartQuery,    // Data fetching with caching
  useMediaQuery,    // Responsive breakpoints
  useDebounce,      // Debounce values
  useLocalStorage,  // Sync with localStorage
} from '@/lib/hooks'
```

## Best Practices

1. **Use stable cache keys** - Include all parameters in key
2. **Set appropriate cacheTime** - Match data change frequency
3. **Handle loading states** - Always show skeleton/loader
4. **Invalidate on mutations** - Clear cache after updates
5. **Prefetch common routes** - Load data before navigation

## Migration

### Before
```typescript
const [data, setData] = useState(null)
useEffect(() => { fetchData().then(setData) }, [])
```

### After
```typescript
import { useSmartQuery } from '@/lib/hooks/use-smart-query'
const { data } = useSmartQuery({ queryFn: fetchData, cacheKey: 'data' })
```
