'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, Mail, Lock, User, ArrowRight, Check } from 'lucide-react'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'

const signupSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type SignupFormValues = z.infer<typeof signupSchema>

interface SignupFormProps {
  className?: string
}

export function SignupForm({ className }: SignupFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const password = form.watch('password')

  // Password strength indicators
  const passwordChecks = [
    { label: 'At least 8 characters', valid: password.length >= 8 },
    { label: 'One uppercase letter', valid: /[A-Z]/.test(password) },
    { label: 'One number', valid: /[0-9]/.test(password) },
  ]

  async function onSubmit(data: SignupFormValues) {
    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    const { error: signUpError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.name,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (signUpError) {
      setError(signUpError.message)
      setIsLoading(false)
      return
    }

    router.push('/signup/verify')
    router.refresh()
  }

  return (
    <div className={className}>
      {/* Decorative geometric accent - different pattern from login */}
      <div className="absolute -top-3 -right-3 w-28 h-28 opacity-[0.03]">
        <svg viewBox="0 0 100 100" fill="currentColor">
          <circle cx="20" cy="20" r="18" />
          <circle cx="70" cy="30" r="12" />
          <circle cx="40" cy="70" r="15" />
          <circle cx="80" cy="75" r="10" />
        </svg>
      </div>

      <div className="relative space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Create your account
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Start tracking your goals and building your financial future
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="animate-in fade-in slide-in-from-top-1 duration-200 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3">
            <p className="text-sm text-destructive font-medium">{error}</p>
          </div>
        )}

        {/* Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Full Name
                  </FormLabel>
                  <FormControl>
                    <div className="relative group">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50 transition-colors group-focus-within:text-foreground" />
                      <Input
                        type="text"
                        placeholder="Your name"
                        className="pl-10 h-12 bg-muted/30 border-muted-foreground/10 transition-all duration-200 focus:bg-background focus:border-foreground/20 focus:shadow-[0_0_0_3px_rgba(0,0,0,0.03)]"
                        disabled={isLoading}
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Email
                  </FormLabel>
                  <FormControl>
                    <div className="relative group">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50 transition-colors group-focus-within:text-foreground" />
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        className="pl-10 h-12 bg-muted/30 border-muted-foreground/10 transition-all duration-200 focus:bg-background focus:border-foreground/20 focus:shadow-[0_0_0_3px_rgba(0,0,0,0.03)]"
                        disabled={isLoading}
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Password
                  </FormLabel>
                  <FormControl>
                    <div className="relative group">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50 transition-colors group-focus-within:text-foreground" />
                      <Input
                        type="password"
                        placeholder="Create a strong password"
                        className="pl-10 h-12 bg-muted/30 border-muted-foreground/10 transition-all duration-200 focus:bg-background focus:border-foreground/20 focus:shadow-[0_0_0_3px_rgba(0,0,0,0.03)]"
                        disabled={isLoading}
                        {...field}
                      />
                    </div>
                  </FormControl>
                  {/* Password strength indicators */}
                  {password && (
                    <div className="space-y-1.5 pt-1">
                      {passwordChecks.map((check) => (
                        <div
                          key={check.label}
                          className={`flex items-center gap-2 text-xs transition-colors duration-200 ${
                            check.valid
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-muted-foreground/60'
                          }`}
                        >
                          <div
                            className={`flex h-4 w-4 items-center justify-center rounded-full transition-all duration-200 ${
                              check.valid
                                ? 'bg-emerald-100 dark:bg-emerald-900/30'
                                : 'bg-muted/50'
                            }`}
                          >
                            {check.valid && <Check className="h-2.5 w-2.5" />}
                          </div>
                          {check.label}
                        </div>
                      ))}
                    </div>
                  )}
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Confirm Password
                  </FormLabel>
                  <FormControl>
                    <div className="relative group">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50 transition-colors group-focus-within:text-foreground" />
                      <Input
                        type="password"
                        placeholder="Confirm your password"
                        className="pl-10 h-12 bg-muted/30 border-muted-foreground/10 transition-all duration-200 focus:bg-background focus:border-foreground/20 focus:shadow-[0_0_0_3px_rgba(0,0,0,0.03)]"
                        disabled={isLoading}
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 text-sm font-medium tracking-wide uppercase transition-all duration-200 hover:tracking-wider group"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </Button>
          </form>
        </Form>

        {/* Terms */}
        <p className="text-center text-xs text-muted-foreground/70 leading-relaxed">
          By creating an account, you agree to our{' '}
          <Link
            href="/terms"
            className="text-muted-foreground hover:text-foreground underline underline-offset-2 transition-colors"
          >
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link
            href="/privacy"
            className="text-muted-foreground hover:text-foreground underline underline-offset-2 transition-colors"
          >
            Privacy Policy
          </Link>
        </p>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-muted-foreground/10" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-background px-4 text-xs text-muted-foreground/60 uppercase tracking-widest">
              or
            </span>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-foreground underline underline-offset-4 decoration-foreground/30 hover:decoration-foreground transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
