'use client'

import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { UseRegister } from '@/hooks/useAuth'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const formSchema = z
  .object({
    email: z.string().email('Email is invalid'),
    lastName: z
      .string()
      .min(2, 'Last name must be at least 2 characters long')
      .max(50, 'Last name must be at most 50 characters long'),
    firstName: z
      .string()
      .min(2, 'First name must be at least 2 characters long')
      .max(50, 'First name must be at most 50 characters long'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters long')
      .max(100, 'Password must be at most 100 characters long'),
    confirmPassword: z
      .string()
      .min(6, 'Confirm password must be at least 6 characters long'),
    avatarUrl: z
      .string()
      .transform((val) => (val === '' ? undefined : val))
      .pipe(z.string().url('Avatar URL must be a valid URL').optional()),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export default function FormSignin() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      lastName: '',
      firstName: '',
      password: '',
      confirmPassword: '',
      avatarUrl: '',
    },
  })

  const register = UseRegister()
  const router = useRouter()

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    toast.promise(register.mutateAsync(data), {
      loading: 'Signing up…',
      success: () => {
        router.push('/login')
        return 'Signed up successfully!'
      },
      error: (error) => `Failed to sign up: ${error.message}`,
    })
  }

  return (
    <div className="w-full max-w-sm space-y-8">
      {/* Mobile logo */}
      <div className="flex lg:hidden">
        <span className="text-4xl font-black leading-none">X</span>
      </div>

      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Create your account</h1>
        <p className="text-muted-foreground text-sm">
          Fill in your details to get started.
        </p>
      </div>

      {/* Form */}
      <form id="form-signin" onSubmit={form.handleSubmit(onSubmit)}>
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              name="firstName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>First name</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="text"
                    placeholder="John"
                    aria-invalid={fieldState.invalid}
                    autoComplete="given-name"
                    className="h-11"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="lastName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Last name</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="text"
                    placeholder="Doe"
                    aria-invalid={fieldState.invalid}
                    autoComplete="family-name"
                    className="h-11"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                  )}
                </Field>
              )}
            />
          </div>

          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Password</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="password"
                  placeholder="••••••••"
                  aria-invalid={fieldState.invalid}
                  autoComplete="new-password"
                  className="h-11"
                />
                {fieldState.invalid && (
                  <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                )}
              </Field>
            )}
          />

          <Controller
            name="confirmPassword"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Confirm password</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="password"
                  placeholder="••••••••"
                  aria-invalid={fieldState.invalid}
                  autoComplete="new-password"
                  className="h-11"
                />
                {fieldState.invalid && (
                  <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                )}
              </Field>
            )}
          />

          <Controller
            name="avatarUrl"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Avatar URL (optional)</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="url"
                  placeholder="https://…"
                  aria-invalid={fieldState.invalid}
                  autoComplete="url"
                  className="h-11"
                />
                {fieldState.invalid && (
                  <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                )}
              </Field>
            )}
          />
        </FieldGroup>

        <div className="mt-6 flex flex-col gap-3 ">
          <Button
            type="button"
            variant="outline"
            onClick={() => form.reset()}
            disabled={register.isPending || !form.formState.isDirty}
            className="h-11 w-full rounded-full font-bold text-base"
          >
            Reset
          </Button>

          <Button
            type="submit"
            form="form-signin"
            disabled={register.isPending || !form.formState.isValid}
            className="h-11 w-full rounded-full font-bold text-base"
          >
            {register.isPending && <Spinner data-icon="inline-start" />}
            {register.isPending ? 'Signing up…' : 'Sign up'}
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

      {/* Login link */}
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-twitter-blue hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}