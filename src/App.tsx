/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { MotionConfig, motion } from 'framer-motion';
import { LogOut, Play, Shield } from 'lucide-react';
import { AccessGate } from './components/AccessGate';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PhotosProvider } from './components/PhotosContext';
import { AdminPage } from './components/admin/AdminPage';
import { ChapterCard } from './components/tahu/ChapterCard';
import { CinematicBackdrop } from './components/tahu/CinematicBackdrop';
import { CurtainStage } from './components/tahu/CurtainStage';
import { ExpandingWindowAndGallery } from './components/tahu/ExpandingWindowAndGallery';
import { LanyardWishChat } from './components/tahu/LanyardWishChat';
import { MagazineSection } from './components/tahu/MagazineSection';
import { PolaroidsSection } from './components/tahu/PolaroidsSection';
import {
  ADMIN_EMAIL,
  DEFAULT_BIRTHDAY_CONTENT,
  normalizeContent,
  type BirthdayContent,
} from './lib/content';
import { auth, db, googleProvider } from './lib/firebase';
import type { PhotosMap } from './lib/photos';
import { useYouTubePlayer } from './lib/useYouTubePlayer';

type AccessState = 'checking' | 'granted' | 'denied';

function friendlyAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  if (code === 'auth/popup-closed-by-user') {
    return 'Sign-in window was closed before completing.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Your browser blocked the Google popup. Please allow popups and try again.';
  }
  return error instanceof Error ? error.message : 'Could not sign in with Google.';
}

function FairytaleExperience({
  isAdmin,
  content,
  onOpenAdmin,
  onSignOut,
}: {
  isAdmin: boolean;
  content: BirthdayContent;
  onOpenAdmin: () => void;
  onSignOut: () => void;
}) {
  const [curtainOpen, setCurtainOpen] = useState(false);
  const { isPlaying, startMusic, toggleMusic } = useYouTubePlayer('tahu-youtube-audio');

  return (
    <div className="min-h-screen cream-canvas text-[#22101f] relative overflow-x-hidden">
      {/* Hidden YouTube IFrame API container (zero visual clutter, audio only) */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] -top-[9999px] w-1 h-1 opacity-0 pointer-events-none overflow-hidden"
      >
        <div id="tahu-youtube-audio" />
      </div>

      {/* Top minimal utility controls (small sign-out + admin shortcut) */}
      <div className="fixed top-3 right-3 z-40 flex items-center gap-2">
        {isAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full bg-[#22101f]/82 backdrop-blur-md border border-[#f0ac3c]/40 text-xs font-medium text-[#f6c978] hover:bg-[#2f172b] transition-colors cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            Admin
          </button>
        )}
        <button
          type="button"
          onClick={onSignOut}
          aria-label="Sign out"
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full bg-[#22101f]/82 backdrop-blur-md border border-[#f7f0ee]/20 text-xs font-medium text-[#f7f0ee]/90 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>

      {/* Steps 1 & 2: Crimson Pleated Curtain + Flip Countdown + 3-2-1 + 2026→2027 Shatter & Balloons */}
      {!curtainOpen && (
        <CurtainStage
          isAdmin={isAdmin}
          isPlaying={isPlaying}
          onStartMusic={startMusic}
          onToggleMusic={toggleMusic}
          onRevealed={() => setCurtainOpen(true)}
        />
      )}

      {/* Main Story (warm cream editorial canvas mounted after curtain reveal) */}
      {curtainOpen && (
        <>
          <CinematicBackdrop />
          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="relative z-20 w-full overflow-x-hidden"
          >
            <PolaroidsSection content={content} />
            <ChapterCard
              numeral="I"
              label="The Keepsake Issue"
              quote="Ten quiet pages gathered for the woman who turned my days into poetry."
            />
            <MagazineSection content={content} />
            <ChapterCard
              numeral="II"
              label="In Every Light"
              quote="Some moments pass in seconds. Somehow with you, they stay for years."
            />
            <ExpandingWindowAndGallery content={content} />
            <ChapterCard
              numeral="III"
              label="A Quiet Promise"
              quote="Across every season that waits ahead, my favorite place remains beside you."
            />
            <LanyardWishChat content={content} />

            <footer className="bg-[#180c15] text-[#f7f0ee] py-12 px-5 text-center space-y-2">
              <p className="font-display italic text-sm text-[#f7f0ee]/60">
                Every fairytale needs a quiet ending — ours is only beginning.
              </p>
              <p className="font-display text-xl text-[#fdf6ee]">The Fairytale of Tahu</p>
              <p className="font-script text-2xl text-[#f6c978]">2 January 2027</p>
            </footer>

            {/* Floating Music Play/Pause button with live equalizer bars */}
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
              className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-[#1a0f18] hover:bg-[#2f172b] border border-[#f0ac3c]/65 text-[#f7f0ee] flex items-center justify-center shadow-[0_10px_28px_rgba(12,5,10,0.45)] transition-transform active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0ac3c]"
              style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
            >
              {isPlaying ? (
                <span className="flex items-end gap-[3px] h-4" aria-hidden="true">
                  <span className="eq-bar w-[3px] h-full rounded-full bg-[#f0ac3c]" />
                  <span className="eq-bar eq-bar-2 w-[3px] h-full rounded-full bg-[#f6c978]" />
                  <span className="eq-bar eq-bar-3 w-[3px] h-full rounded-full bg-[#f0ac3c]" />
                </span>
              ) : (
                <Play className="w-5 h-5 ml-0.5 text-[#f0ac3c]" aria-hidden="true" />
              )}
            </button>
          </motion.main>
        </>
      )}
    </div>
  );
}

function FairytaleApp() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [accessState, setAccessState] = useState<AccessState>('checking');
  const [content, setContent] = useState<BirthdayContent>(DEFAULT_BIRTHDAY_CONTENT);
  const [photos, setPhotos] = useState<PhotosMap>({});

  // Client-side route tracking for /admin
  const navigate = useCallback((to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setPathname(to);
  }, []);

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setAccessState('checking');
        setContent(DEFAULT_BIRTHDAY_CONTENT);
        setPhotos({});
      }
    });
    return unsub;
  }, []);

  const userEmailLower = user?.email?.toLowerCase() ?? '';
  const isAdmin = Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL);

  // Real-time allowlist check (immediately revokes access if admin deletes email)
  useEffect(() => {
    if (!authReady || !user) return;

    if (!user.emailVerified || !userEmailLower) {
      setAccessState('denied');
      return;
    }

    if (isAdmin) {
      setAccessState('granted');
      return;
    }

    setAccessState('checking');
    const allowedRef = doc(db, 'allowed', userEmailLower);
    const unsub = onSnapshot(
      allowedRef,
      (snap) => {
        setAccessState(snap.exists() ? 'granted' : 'denied');
      },
      () => {
        setAccessState('denied');
      },
    );
    return unsub;
  }, [authReady, user, userEmailLower, isAdmin]);

  // Redirect non-admins away from /admin
  useEffect(() => {
    if (!authReady) return;
    if (pathname === '/admin' && user && accessState !== 'checking' && !isAdmin) {
      navigate('/');
    }
  }, [authReady, pathname, user, accessState, isAdmin, navigate]);

  // Real-time content & photos listener (single subscription for main + photo_1..12)
  useEffect(() => {
    if (!authReady || !user || accessState !== 'granted') return;
    const unsub = onSnapshot(
      collection(db, 'content'),
      (snap) => {
        let nextContent: BirthdayContent = DEFAULT_BIRTHDAY_CONTENT;
        const nextPhotos: PhotosMap = {};

        for (const d of snap.docs) {
          if (d.id === 'main') {
            nextContent = normalizeContent(d.data() as Record<string, unknown>);
          } else if (/^photo_(1[0-2]|[1-9])$/.test(d.id)) {
            const slot = Number(d.id.slice(6));
            const dataUrl = (d.data() as { dataUrl?: unknown }).dataUrl;
            if (typeof dataUrl === 'string' && dataUrl.length > 0) {
              nextPhotos[slot] = dataUrl;
            }
          }
        }

        setContent(nextContent);
        setPhotos(nextPhotos);
      },
      () => {
        setContent(DEFAULT_BIRTHDAY_CONTENT);
        setPhotos({});
      },
    );
    return unsub;
  }, [authReady, user, accessState]);

  const handleSignIn = async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(friendlyAuthError(error));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    if (pathname === '/admin') navigate('/');
  };

  // Show nothing from the site before auth & access are confirmed
  if (!authReady) {
    return (
      <AccessGate
        mode="checking"
        isSigningIn={false}
        authError={null}
        onSignIn={() => {}}
        onSignOut={() => void handleSignOut()}
      />
    );
  }

  if (!user) {
    return (
      <AccessGate
        mode="login"
        isSigningIn={isSigningIn}
        authError={authError}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
      />
    );
  }

  if (accessState === 'checking') {
    return (
      <AccessGate
        mode="checking"
        email={user.email}
        isSigningIn={false}
        authError={null}
        onSignIn={() => {}}
        onSignOut={() => void handleSignOut()}
      />
    );
  }

  if (accessState === 'denied') {
    return (
      <AccessGate
        mode="denied"
        email={user.email}
        isSigningIn={false}
        authError={null}
        onSignIn={() => {}}
        onSignOut={() => void handleSignOut()}
      />
    );
  }

  if (pathname === '/admin' && isAdmin) {
    return (
      <PhotosProvider value={photos}>
        <AdminPage
          adminEmail={ADMIN_EMAIL}
          photos={photos}
          onBackToSite={() => navigate('/')}
          onSignOut={() => void handleSignOut()}
        />
      </PhotosProvider>
    );
  }

  return (
    <PhotosProvider value={photos}>
      <FairytaleExperience
        isAdmin={isAdmin}
        content={content}
        onOpenAdmin={() => navigate('/admin')}
        onSignOut={() => void handleSignOut()}
      />
    </PhotosProvider>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <FairytaleApp />
      </ErrorBoundary>
    </MotionConfig>
  );
}
