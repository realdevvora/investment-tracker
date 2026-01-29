import { Metadata } from 'next'
import Link from 'next/link'
import { SignupForm } from '@/components/auth/signup-form'

export const metadata: Metadata = {
  title: 'Create Account | Goal Helper',
  description: 'Create your Goal Helper account and start tracking your goals',
}

export default function SignupPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left panel - decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-foreground relative overflow-hidden">
        {/* Abstract organic pattern - different from login */}
        <div className="absolute inset-0 opacity-[0.03]">
          <svg
            className="w-full h-full"
            viewBox="0 0 400 800"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="100" cy="120" r="60" fill="currentColor" className="text-background" />
            <circle cx="280" cy="80" r="40" fill="currentColor" className="text-background" />
            <circle cx="350" cy="200" r="30" fill="currentColor" className="text-background" />
            <circle cx="180" cy="250" r="50" fill="currentColor" className="text-background" />
            <circle cx="60" cy="350" r="45" fill="currentColor" className="text-background" />
            <circle cx="300" cy="380" r="55" fill="currentColor" className="text-background" />
            <circle cx="150" cy="480" r="35" fill="currentColor" className="text-background" />
            <circle cx="320" cy="520" r="25" fill="currentColor" className="text-background" />
            <circle cx="80" cy="580" r="50" fill="currentColor" className="text-background" />
            <circle cx="250" cy="650" r="45" fill="currentColor" className="text-background" />
            <circle cx="380" cy="700" r="35" fill="currentColor" className="text-background" />
            <circle cx="120" cy="720" r="40" fill="currentColor" className="text-background" />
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

          <div className="space-y-8 max-w-md">
            <h2 className="text-3xl font-light leading-tight opacity-95">
              Start your journey to financial freedom today
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-background/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm font-medium">1</span>
                </div>
                <div>
                  <h3 className="font-medium">Set your goals</h3>
                  <p className="text-sm opacity-70">Define what you want to achieve</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-background/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm font-medium">2</span>
                </div>
                <div>
                  <h3 className="font-medium">Track progress</h3>
                  <p className="text-sm opacity-70">Monitor your investments and milestones</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-background/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm font-medium">3</span>
                </div>
                <div>
                  <h3 className="font-medium">Achieve success</h3>
                  <p className="text-sm opacity-70">Reach your financial milestones</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-sm opacity-50">
            Join thousands of users building their financial future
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
            <SignupForm />
          </div>
        </div>
      </div>
    </div>
  )
}
