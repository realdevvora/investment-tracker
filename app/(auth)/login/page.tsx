import { Metadata } from 'next'
import Link from 'next/link'
import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = {
  title: 'Sign In | Goal Helper',
  description: 'Sign in to your Goal Helper account',
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left panel - decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-foreground relative overflow-hidden">
        {/* Abstract geometric pattern */}
        <div className="absolute inset-0 opacity-[0.03]">
          <svg
            className="w-full h-full"
            viewBox="0 0 400 800"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="50" y="100" width="120" height="120" fill="currentColor" className="text-background" />
            <rect x="200" y="50" width="80" height="80" fill="currentColor" className="text-background" />
            <rect x="300" y="180" width="60" height="60" fill="currentColor" className="text-background" />
            <rect x="100" y="280" width="100" height="100" fill="currentColor" className="text-background" />
            <rect x="250" y="320" width="90" height="90" fill="currentColor" className="text-background" />
            <rect x="50" y="450" width="70" height="70" fill="currentColor" className="text-background" />
            <rect x="180" y="500" width="110" height="110" fill="currentColor" className="text-background" />
            <rect x="320" y="480" width="50" height="50" fill="currentColor" className="text-background" />
            <rect x="80" y="600" width="85" height="85" fill="currentColor" className="text-background" />
            <rect x="230" y="680" width="95" height="95" fill="currentColor" className="text-background" />
          </svg>
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 text-background">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-background/10 flex items-center justify-center">
                <span className="text-xl font-bold">G</span>
              </div>
              <span className="text-xl font-semibold tracking-tight">Goal Helper</span>
            </Link>
          </div>

          <div className="space-y-6 max-w-md">
            <blockquote className="text-2xl font-light leading-relaxed opacity-90">
              &quot;The best time to start investing was yesterday. The second best time is now.&quot;
            </blockquote>
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-background/20" />
              <span className="text-sm opacity-60 uppercase tracking-widest">Track. Achieve. Grow.</span>
              <div className="h-px flex-1 bg-background/20" />
            </div>
          </div>

          <div className="text-sm opacity-50">
            Secure authentication powered by Supabase
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden mb-12">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-foreground flex items-center justify-center">
                <span className="text-xl font-bold text-background">G</span>
              </div>
              <span className="text-xl font-semibold tracking-tight">Goal Helper</span>
            </Link>
          </div>

          <div className="relative">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  )
}
