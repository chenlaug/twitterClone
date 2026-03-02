export type DataLogin = {
  user: {
    id: string
    email: string
    firstName: string
  }
  accessToken: string
  refreshToken: string
}
export type User = {
  id: string
  email: string
  firstName: string
}

export type AuthStore = {
  user: User | null
  setUser: (user: User | null) => void
}
