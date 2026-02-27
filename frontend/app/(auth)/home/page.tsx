'use client'

import { useAuthStore } from "@/store/authStore";

export default function Page() {
    const user = useAuthStore((state) => state.user)
  return (
    <div>{user ? (
        <div>
          <p>{user.firstName} {user.lastName}</p>
          <p>{user.email}</p>
        </div>
      ) : (
        <p>Not logged in</p>
      )}</div>
  )
}
