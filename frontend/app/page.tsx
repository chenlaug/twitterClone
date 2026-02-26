import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col-reverse bg-white md:flex-row dark:bg-black">
      {/* Colonne gauche — boutons */}
      <div className="flex w-full flex-col items-center justify-center gap-4 px-8 py-12 md:w-1/2 md:items-start md:px-16">
        <h1 className="mb-6 text-center text-3xl font-bold text-black md:text-left md:text-4xl dark:text-white">
          Ce qui se passe dans le monde
        </h1>
        <p className="mb-4 text-center text-lg text-zinc-600 md:text-left md:text-xl dark:text-zinc-400">
          Rejoignez la conversation.
        </p>
        <div className="flex w-full max-w-xs flex-col gap-3">
          <Button asChild className="w-full" size="lg">
            <Link href="/Login">Se connecter</Link>
          </Button>
          <Button asChild variant="outline" className="w-full" size="lg">
            <Link href="/login/google">Continuer avec Google</Link>
          </Button>
          <Button asChild variant="secondary" className="w-full" size="lg">
            <Link href="/Signin">Créer un compte</Link>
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
