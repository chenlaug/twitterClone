import { fetchApi } from '@/lib/fetchApi'
import { useQuery } from '@tanstack/react-query'

export function useTest() {
  return useQuery({
    queryKey: ['test'],
    queryFn: async () => {
      return fetchApi("/test")
    },
  })
}
