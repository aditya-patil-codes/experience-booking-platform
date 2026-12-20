import { useQuery, type QueryKey, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";
import { useHydrated } from "./useHydrated";

// Use this instead of useQuery, everywhere.
//
// The server always renders "loading", because it does not fetch this data. React then wakes the
// page up in pieces, and all pieces share one cache. So the footer can finish loading the cities
// before the search form wakes up. That form must still say "loading" in its very first render,
// or it will not match the server's HTML.
export function useApiQuery<TFetched, TError = Error, TData = TFetched, TKey extends QueryKey = QueryKey>(
  options: UseQueryOptions<TFetched, TError, TData, TKey>,
): UseQueryResult<TData, TError> {
  const hydrated = useHydrated();
  const query = useQuery(options);
  if (hydrated) return query;

  return {
    status: "pending",
    data: undefined,
    error: null,
    isPending: true,
    isError: false,
    isSuccess: false,
    isFetching: true,
    isPlaceholderData: false,
    refetch: query.refetch,
  } as UseQueryResult<TData, TError>;
}
