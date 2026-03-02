export function setCookie(name: string, value: string, maxAgeSec: number) {
  document.cookie = `${name}=${value}; path=/; max-age=${maxAgeSec}; SameSite=Lax`
}

export function deleteCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0`
}
