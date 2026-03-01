import { fetchApi } from '@/lib/fetchApi'
import { useAuthStore } from '@/store/authStore'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function UseLogin() {
  const queryClient = useQueryClient()
  const setUser = useAuthStore((state) => state.setUser)

  return useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await fetchApi('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      })
      return response
    },
    onSuccess: (data) => {
      console.log(data);
      
      setUser(data.user)
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    },
  })
}
