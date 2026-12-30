import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Pause, Play } from 'lucide-react';
import { BIRTHDAY_ISO } from '../../lib/content';
import { CURTAIN_EASE } from '../../lib/motion';
import { PhotoFrame } from '../PhotoFrame';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
}

function computeTimeLeft(): TimeLeft {
  const target = new Date(BIRTHDAY_ISO).getTime();
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, reached: false };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

const BALLOONS = [
  { id: 0, x: 8, color: '#ef476f', size: 62, delay: 0.0, duration: 2.35 },
  { id: 1, x: 22, color: '#ffd166', size: 54, delay: 0.14, duration: 2.5 },
  { id: 2, x: 37, color: '#06d6a0', size: 66, delay: 0.06, duration: 2.25 },
  { id: 3, x: 52, color: '#118ab2', size: 58, delay: 0.2, duration: 2.45 },
  { id: 4, x: 66, color: '#f0ac3c', size: 64, delay: 0.1, duration: 2.3 },
  { id: 5, x: 80, color: '#b56576', size: 56, delay: 0.18, duration: 2.55 },
  { id: 6, x: 92, color: '#9b5de5', size: 60, delay: 0.04, duration: 2.4 },
];

const SHARDS = Array.from({ length: 20 }, (_, i) => {
  const angle = (i / 20) * Math.PI * 2;
  const dist = 120 + (i % 4) * 55;
  return {
    id: i,
    tx: Math.cos(angle) * dist,
    ty: Math.sin(angle) * dist - 20,
    rot: (i % 2 === 0 ? 1 : -1) * (90 + (i % 5) * 45),
    size: 10 + (i % 3) * 8,
  };
});

interface CurtainStageProps {
  isAdmin: boolean;
  isPlaying: boolean;
  onStartMusic: () => void;
  onToggleMusic: () => void;
  onRevealed: () => void;
}

export function CurtainStage({
  isAdmin,
  isPlaying,
  onStartMusic,
  onToggleMusic,
  onRevealed,
}: CurtainStageProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft());
  const [phase, setPhase] = useState<
    'closed' | 'opening' | 'countdown' | 'yearTap' | 'shatter' | 'rising'
  >('closed');
  const [countNumber, setCountNumber] = useState<number>(3);

  useEffect(() => {
    if (phase !== 'closed') return;
    const id = window.setInterval(() => setTimeLeft(computeTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const fireCelebrationConfetti = () => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const palette = ['#f0ac3c', '#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#f7f0ee'];
    confetti({
      particleCount: 120,
      spread: 92,
      startVelocity: 44,
      origin: { y: 0.56 },
      colors: palette,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 70,
        angle: 60,
        spread: 62,
        origin: { x: 0.04, y: 0.72 },
        colors: palette,
      });
      confetti({
        particleCount: 70,
        angle: 120,
        spread: 62,
        origin: { x: 0.96, y: 0.72 },
        colors: palette,
      });
    }, 240);
  };

  const handleOpen = () => {
    onStartMusic();
    setPhase('opening');

    window.setTimeout(() => {
      setPhase('countdown');
      setCountNumber(3);
    }, 880);

    window.setTimeout(() => setCountNumber(2), 1650);
    window.setTimeout(() => setCountNumber(1), 2400);
    window.setTimeout(() => {
      setPhase('yearTap');
    }, 3150);
  };

  const handleYearTap = () => {
    if (phase !== 'yearTap') return;
    setPhase('shatter');
    fireCelebrationConfetti();

    window.setTimeout(() => {
      setPhase('rising');
    }, 1550);

    window.setTimeout(() => {
      onRevealed();
    }, 2450);
  };

  const canOpen = timeLeft.reached || isAdmin;

  return (
    <motion.div
      animate={phase === 'rising' ? { y: '-102%' } : { y: '0%' }}
      transition={{ duration: 0.95, ease: [0.65, 0, 0.25, 1] }}
      className="fixed inset-0 z-50 overflow-hidden bg-[#12060b]"
    >
      {/* Atmospheric background photo shown behind countdown & 2026->2027 shatter */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className={`absolute inset-0 transition-opacity duration-1000 ${
            phase === 'yearTap' || phase === 'shatter' || phase === 'rising'
              ? 'opacity-35'
              : 'opacity-10'
          }`}
        >
          <PhotoFrame
            index={12}
            alt=""
            className="w-full h-full object-cover scale-105 blur-[3px]"
            eager
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(240,172,60,0.16) 0%, rgba(18,6,11,0.78) 56%, rgba(8,2,5,0.97) 100%)',
          }}
        />
      </div>

      {/* Left vertical-pleated crimson curtain */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '0%' }}
        animate={{ x: phase === 'closed' ? '0%' : '-102%' }}
        transition={{ duration: 1.25, ease: CURTAIN_EASE }}
        className="absolute inset-y-0 left-0 w-1/2 pleated-curtain-left shadow-[20px_0_50px_rgba(0,0,0,0.68)] z-20"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d0204]/70 via-transparent to-[#0d0204]/78" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0204]/72 via-transparent to-[#0a0204]/45" />
        <div className="absolute inset-y-0 right-0 w-[2px] bg-gradient-to-b from-[#f6c978]/10 via-[#f0ac3c]/65 to-[#f6c978]/10" />
      </motion.div>

      {/* Right vertical-pleated crimson curtain */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '0%' }}
        animate={{ x: phase === 'closed' ? '0%' : '102%' }}
        transition={{ duration: 1.25, ease: CURTAIN_EASE }}
        className="absolute inset-y-0 right-0 w-1/2 pleated-curtain-right shadow-[-20px_0_50px_rgba(0,0,0,0.68)] z-20"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d0204]/70 via-transparent to-[#0d0204]/78" />
        <div className="absolute inset-0 bg-gradient-to-l from-[#0a0204]/72 via-transparent to-[#0a0204]/45" />
        <div className="absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-[#f6c978]/10 via-[#f0ac3c]/65 to-[#f6c978]/10" />
      </motion.div>

      {/* Stage spotlight shimmer across closed curtain */}
      {phase === 'closed' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              'radial-gradient(ellipse at 50% 44%, rgba(255, 224, 178, 0.24) 0%, rgba(240, 172, 60, 0.08) 38%, transparent 72%)',
          }}
        />
      )}

      {/* Closed curtain center title + flip-clock countdown */}
      <AnimatePresence>
        {phase === 'closed' && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, filter: 'blur(6px)' }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-30 h-full flex flex-col items-center justify-center px-5 text-center"
          >
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl sm:text-6xl font-semibold text-[#fdf6ee] drop-shadow-[0_6px_26px_rgba(0,0,0,0.65)] tracking-tight"
            >
              Tahu’s Birthday
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.32, duration: 0.7 }}
              className="font-display italic text-sm sm:text-base text-[#f6c978]/92 mt-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]"
            >
              Counting down to the day the world grew brighter
            </motion.p>

            {/* Dark split-flap flip-clock tiles matching reference video */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.44, duration: 0.7 }}
              aria-label="Countdown to Tahu's birthday"
              className="mt-8 flex items-center justify-center gap-2 sm:gap-4"
            >
              {[
                { label: 'DAYS', value: String(timeLeft.days) },
                { label: 'HOURS', value: pad(timeLeft.hours) },
                { label: 'MIN', value: pad(timeLeft.minutes) },
                { label: 'SEC', value: pad(timeLeft.seconds) },
              ].map((unit, idx) => (
                <div key={unit.label} className="flex items-center gap-2 sm:gap-4">
                  <div className="flex flex-col items-center gap-2">
                    <div className="flip-tile w-[68px] sm:w-[96px] h-[72px] sm:h-[96px] rounded-xl border border-[#f6c978]/28 flex items-center justify-center overflow-hidden">
                      <motion.span
                        key={unit.label === 'SEC' ? unit.value : undefined}
                        initial={unit.label === 'SEC' ? { y: -8, opacity: 0.55 } : false}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.25 }}
                        className="font-sans font-bold text-3xl sm:text-5xl text-[#fff9f2] tabular-nums tracking-tight"
                      >
                        {unit.value}
                      </motion.span>
                    </div>
                    <span className="text-[10px] tracking-[0.22em] text-[#f7e7cf]/82 font-semibold">
                      {unit.label}
                    </span>
                  </div>
                  {idx < 3 && (
                    <span
                      aria-hidden="true"
                      className="text-[#f6c978]/70 font-bold text-xl sm:text-2xl -mt-6"
                    >
                      :
                    </span>
                  )}
                </div>
              ))}
            </motion.div>

            <p className="mt-8 text-[11px] tracking-[0.24em] uppercase text-[#f7e7cf]/75">
              2 January 2027 · A surprise awaits
            </p>

            {canOpen ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.62, duration: 0.6 }}
                className="mt-5 flex flex-col items-center gap-2.5"
              >
                <button
                  type="button"
                  onClick={handleOpen}
                  className="cta-glow-ring sheen-hover min-h-[50px] px-9 py-3 rounded-full bg-gradient-to-r from-[#f0ac3c] via-[#f8d084] to-[#f0ac3c] text-[#22101f] text-sm font-bold tracking-wide transition-transform active:scale-[0.97] hover:scale-[1.03] cursor-pointer shadow-[0_14px_38px_rgba(240,172,60,0.38)]"
                >
                  Open the curtain
                </button>
                {!timeLeft.reached && isAdmin && (
                  <p className="text-[11px] text-[#f7e7cf]/68">
                    Admin preview enabled — opens anytime for testing
                  </p>
                )}
              </motion.div>
            ) : (
              <p className="mt-5 text-xs sm:text-sm text-[#f7f0ee]/78 max-w-xs">
                The crimson curtain opens at midnight on 2 January 2027.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bold white rolling 3 - 2 - 1 countdown */}
      <AnimatePresence mode="wait">
        {phase === 'countdown' && (
          <motion.div
            key={countNumber}
            initial={{ opacity: 0, y: 55, scale: 0.85, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -55, scale: 1.15, filter: 'blur(8px)' }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none"
          >
            <span className="font-sans font-extrabold text-[150px] sm:text-[220px] leading-none text-white tabular-nums drop-shadow-[0_16px_48px_rgba(0,0,0,0.85)]">
              {countNumber}
            </span>
            <span className="mt-4 text-[11px] tracking-[0.28em] uppercase text-[#f6c978]/80">
              Counting the magic
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive 2026 -> Tap to shatter into 2027 + glossy 3D balloons! */}
      <AnimatePresence>
        {(phase === 'yearTap' || phase === 'shatter' || phase === 'rising') && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center px-5 text-center"
          >
            {phase === 'yearTap' && (
              <motion.button
                type="button"
                onClick={handleYearTap}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                className="flex flex-col items-center cursor-pointer group focus-visible:outline-none"
                aria-label="Tap 2026 to celebrate Tahu's birthday in 2027"
              >
                <motion.span
                  animate={{
                    textShadow: [
                      '0 0 32px rgba(240,172,60,0.28)',
                      '0 0 60px rgba(240,172,60,0.65)',
                      '0 0 32px rgba(240,172,60,0.28)',
                    ],
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="font-sans font-extrabold text-[96px] sm:text-[176px] leading-none text-white tabular-nums tracking-tight"
                >
                  2026
                </motion.span>
                <span className="mt-6 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/12 backdrop-blur-md border border-[#f6c978]/45 text-xs tracking-[0.2em] uppercase text-[#f6c978] group-hover:bg-[#f0ac3c] group-hover:text-[#22101f] transition-colors">
                  Tap 2026 to step into your day
                </span>
              </motion.button>
            )}

            {(phase === 'shatter' || phase === 'rising') && (
              <div className="relative flex flex-col items-center justify-center">
                {/* Golden shatter embers flying outward */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  {SHARDS.map((shard) => (
                    <motion.span
                      key={shard.id}
                      initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                      animate={{
                        x: shard.tx,
                        y: shard.ty,
                        opacity: 0,
                        scale: 0.35,
                        rotate: shard.rot,
                      }}
                      transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                      style={{ width: shard.size, height: shard.size * 0.7 }}
                      className="absolute rounded-[3px] bg-gradient-to-br from-[#fff2c2] via-[#f0ac3c] to-[#9b2757] shadow-[0_0_16px_rgba(240,172,60,0.8)]"
                    />
                  ))}
                </div>

                <motion.span
                  initial={{ opacity: 0, scale: 0.55, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  transition={{ delay: 0.22, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="font-sans font-extrabold text-[96px] sm:text-[176px] leading-none text-white tabular-nums tracking-tight drop-shadow-[0_0_52px_rgba(240,172,60,0.55)]"
                >
                  2027
                </motion.span>
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 0.55 }}
                  className="font-script text-3xl sm:text-4xl text-[#f6c978] mt-3"
                >
                  Happy Birthday, Tahu
                </motion.p>
              </div>
            )}

            {/* Floating glossy 3D balloons rising across stage */}
            {(phase === 'shatter' || phase === 'rising') && (
              <div className="pointer-events-none fixed inset-0 overflow-hidden z-20">
                {BALLOONS.map((b) => (
                  <motion.div
                    key={b.id}
                    initial={{ y: '115vh', x: `${b.x}vw`, rotate: -8, opacity: 0.96 }}
                    animate={{ y: '-25vh', rotate: b.id % 2 === 0 ? 8 : -10, opacity: 1 }}
                    transition={{
                      delay: b.delay,
                      duration: b.duration,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="absolute top-0 left-0 -translate-x-1/2 flex flex-col items-center"
                  >
                    <div
                      className="balloon-body"
                      style={{
                        width: b.size,
                        height: b.size * 1.18,
                        backgroundColor: b.color,
                      }}
                    />
                    <div className="w-[1.5px] h-16 bg-white/45" />
                  </motion.div>
                ))}
              </div>
            )}

            {/* Sleek bottom floating mini music card matching reference video */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.55 }}
              className="fixed bottom-7 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-[#1f1219]/85 backdrop-blur-xl border border-white/15 shadow-[0_14px_36px_rgba(0,0,0,0.55)] min-w-[240px]"
            >
              <div className="w-9 h-9 rounded-lg overflow-hidden bg-[#3c1831] shrink-0">
                <PhotoFrame index={1} alt="" className="w-full h-full object-cover" eager />
              </div>
              <div className="text-left flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">Tahu’s Song</p>
                <p className="text-[10px] text-[#f6c978]/85 truncate">Special Birthday Track</p>
              </div>
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
                className="w-8 h-8 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center text-[#f6c978] cursor-pointer shrink-0"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
                )}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
