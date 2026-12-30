import { LogOut, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

interface AccessGateProps {
  mode: 'login' | 'checking' | 'denied';
  email?: string | null;
  isSigningIn: boolean;
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function AccessGate({
  mode,
  email,
  isSigningIn,
  authError,
  onSignIn,
  onSignOut,
}: AccessGateProps) {
  return (
    <div className="min-h-screen w-full bg-[#22101f] velvet-grain text-[#f7f0ee] flex items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm text-center space-y-6"
      >
        <div className="w-12 h-12 mx-auto rounded-full border border-[#f0ac3c]/35 bg-[#7d1f46]/30 flex items-center justify-center">
          <Lock className="w-5 h-5 text-[#f0ac3c]" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#f7f0ee] [text-wrap:balance]">
            The Fairytale of Tahu
          </h1>
          <p className="text-sm text-[#f7f0ee]/65">
            2 January 2027
          </p>
        </div>

        {mode === 'checking' && (
          <p className="text-sm text-[#f7f0ee]/75 pt-2">Confirming your invitation...</p>
        )}

        {mode === 'login' && (
          <div className="space-y-4 pt-2">
            <p className="text-sm leading-relaxed text-[#f7f0ee]/75">
              This surprise is reserved for invited guests. Sign in with Google to continue.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#f0ac3c] hover:bg-[#f6c978] disabled:opacity-60 text-[#22101f] text-sm font-semibold tracking-wide transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0ac3c]"
            >
              {isSigningIn ? 'Opening Google...' : 'Sign in with Google'}
            </button>
            {authError && (
              <p role="alert" className="text-xs text-[#f7f0ee] bg-[#7d1f46]/60 border border-[#f0ac3c]/30 rounded-xl px-4 py-3">
                {authError}
              </p>
            )}
          </div>
        )}

        {mode === 'denied' && (
          <div className="space-y-5 pt-2">
            <p className="text-base leading-relaxed text-[#f7f0ee]">
              This surprise is private. Ask the admin for access.
            </p>
            {email && (
              <p className="text-xs text-[#f7f0ee]/60 break-all">
                Signed in as {email}
              </p>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full border border-[#f7f0ee]/30 text-sm font-medium text-[#f7f0ee] hover:bg-[#f7f0ee]/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
