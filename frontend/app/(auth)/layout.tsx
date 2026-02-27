"use client"

import { useAuthStore } from "@/store/authStore"

export default function Layout({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((state) => state.user)
    console.log(user);

  return (
    <div>
      {user ? (
        <div>
          <p>{user.firstName} {user.lastName}</p>
          <p>{user.email}</p>
        </div>
      ) : (
        <p>Not logged in</p>
      )}
      {children}
    </div>
  )
}