'use client'

import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { UseLogin } from '@/hooks/useAuth'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const formSchema = z.object({
  email: z.string().email('Email is invalid'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters long')
    .max(100, 'Password must be at most 100 characters long'),
})

export default function FormLogin() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const login = UseLogin()
  const router = useRouter()

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    toast.promise(login.mutateAsync(data), {
      loading: 'Signing in…',
      success: () => {
        router.push('/home');
        return 'Signed in successfully!';
      },
      error: (error) => `Failed to sign in: ${error.message}`,
    });
};

  return (
    <div className="w-full max-w-sm space-y-8">
      {/* Mobile*/}
      <div className="flex lg:hidden">
        <span className="text-4xl font-black leading-none">X</span>
      </div>

      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Sign in to X</h1>
        <p className="text-muted-foreground text-sm">
          Welcome back ! Enter your credentials below.
        </p>
      </div>

      {/* Form */}
      <form id="form-login" onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Email</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="email"
                  placeholder="you@example.com"
                  aria-invalid={fieldState.invalid}
                  autoComplete="email"
                  className="h-11"
                />
                {fieldState.invalid && (
                  <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                )}
              </Field>
            )}
          />
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-center justify-between">
                  <FieldLabel>Password</FieldLabel>
                  <Link
                    href="#"
                    className="text-xs font-medium text-twitter-blue hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  {...field}
                  id={field.name}
                  type="password"
                  placeholder="••••••••"
                  aria-invalid={fieldState.invalid}
                  autoComplete="current-password"
                  className="h-11"
                />
                {fieldState.invalid && (
                  <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                )}
              </Field>
            )}
          />
        </FieldGroup>

        <div className="mt-6">
          <Button
            type="submit"
            form="form-login"
            disabled={login.isPending || !form.formState.isValid}
            className="w-full h-11 rounded-full font-bold text-base"
          >
            {login.isPending && <Spinner data-icon="inline-start" />}
            {login.isPending ? 'Signing in…' : 'Sign in'}
          </Button>
        </div>
      </form>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-background px-3 text-muted-foreground">or</span>
        </div>
      </div>

      {/* Sign up link */}
      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          href="/signin"
          className="font-semibold text-twitter-blue hover:underline"
        >
          Sign up
        </Link>
      </p>
    </div>
  )
}
