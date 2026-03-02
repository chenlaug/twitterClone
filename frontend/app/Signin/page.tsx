import FormSignin from './formSignin'

export default function Page() {
  return (
    <div className="flex min-h-screen">
      {/* Colonne gauche — logo */}
      <div className="hidden bg-black lg:flex lg:w-1/2 items-center justify-center dark:bg-white">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-24 w-24 fill-white md:h-64 md:w-64 dark:fill-black"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.741l7.732-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
        </svg>
      </div>

      {/* Colonne droite — form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 lg:px-16">
        <FormSignin />
      </div>
    </div>
  )
}