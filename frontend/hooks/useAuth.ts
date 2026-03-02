import { deleteCookie, getCookie, setCookie } from '@/lib/cookies'
import { fetchApi } from '@/lib/fetchApi'
import { useAuthStore } from '@/store/authStore'
import type { DataLogin, registerData } from '@/types/auth.Type'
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
    onSuccess: (data: DataLogin) => {
      setCookie('accessToken', data.accessToken, 60 * 15) // 15 minutes
      setCookie('refreshToken', data.refreshToken, 60 * 60 * 24 * 7) // 7 days
      setUser(data.user)
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    },
  })
}

export function UseRegister() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: registerData) => {
      const response = await fetchApi('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      })
      return response
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    },
  })
}

export function UseLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const response = await fetchApi('/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getCookie('accessToken')}`,
        },
      })
      return response
    },
    onSuccess: () => {
      deleteCookie('accessToken')
      deleteCookie('refreshToken')
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    },
  })
}
