import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex flex-col-reverse bg-white md:flex-row dark:bg-black">
      {/* Colonne gauche — boutons */}
      <div className="flex w-full mx-auto max-w-xl flex-col items-center justify-center gap-4 px-8 py-12 md:w-1/2 md:items-start md:px-16">
        <h1 className="mb-6 text-center text-3xl font-bold text-black md:text-left md:text-4xl dark:text-white">
          Ce qui se passe dans le monde
        </h1>
        <p className="mb-4 text-center text-lg text-zinc-600 md:text-left md:text-xl dark:text-zinc-400">
          Rejoignez la conversation.
        </p>
        <div className="flex w-full max-w-xs flex-col gap-3">
          <Button asChild className="w-full" size="lg">
            <Link href="/login">Se connecter</Link>
          </Button>
          <Button asChild variant="outline" className="w-full" size="lg" >
            <Link href="/Test">
            Continuer avec Google
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            </Link>
          </Button>
          <Separator/>
          <Button asChild variant="secondary" className="w-full" size="lg">
            <Link href="/signin">Créer un compte</Link>
          </Button>
        </div>
      </div>

      {/* Colonne droite — logo */}
      <div className="flex min-h-48 w-full items-center justify-center bg-black py-10 md:min-h-screen md:w-1/2 dark:bg-white">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-24 w-24 fill-white md:h-64 md:w-64 dark:fill-black"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.741l7.732-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
        </svg>
      </div>
    </div>
  )
}
