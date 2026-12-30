import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, X } from 'lucide-react';
import type { BirthdayContent } from '../../lib/content';
import { CINEMA_EASE, REVEAL_VIEWPORT, SILK_SPRING } from '../../lib/motion';
import { PhotoFrame } from '../PhotoFrame';

interface PolaroidsSectionProps {
  content: BirthdayContent;
}

// Graceful S-curve ribbon points forming a visual loop across the warm cream hero
const RIBBON_NODES = [
  { x: 4, y: 74, rot: -10, photo: 1 },
  { x: 14, y: 69, rot: -6, photo: 2 },
  { x: 24, y: 64, rot: -4, photo: 3 },
  { x: 35, y: 58, rot: -7, photo: 4 },
  { x: 46, y: 50, rot: -11, photo: 5 },
  { x: 54, y: 36, rot: -18, photo: 6 },
  { x: 50, y: 20, rot: -10, photo: 7 },
  { x: 42, y: 15, rot: 8, photo: 8 },
  { x: 43, y: 31, rot: 14, photo: 9 },
  { x: 52, y: 46, rot: 8, photo: 10 },
  { x: 64, y: 55, rot: 2, photo: 11 },
  { x: 76, y: 57, rot: -4, photo: 12 },
  { x: 87, y: 52, rot: -9, photo: 1 },
  { x: 96, y: 45, rot: -13, photo: 2 },
];

const POLAROID_LAYOUT = [
  { rotate: -6, tapeRot: -14, heartPos: 'top-2 right-2' },
  { rotate: 4, tapeRot: 12, heartPos: '-top-2 -right-2' },
  { rotate: -3.5, tapeRot: -8, heartPos: 'top-2 left-2' },
  { rotate: 5, tapeRot: 16, heartPos: '-top-2 -left-2' },
  { rotate: -4.5, tapeRot: -10, heartPos: 'top-2 right-2' },
  { rotate: 3.2, tapeRot: 10, heartPos: '-top-2 -right-2' },
];

const BUTTERFLY_PATHS = [
  { id: 0, startX: 8, startY: 16, dx: 26, dy: 14, duration: 7.5, delay: 0 },
  { id: 1, startX: 72, startY: 22, dx: -24, dy: 18, duration: 8.2, delay: 0.5 },
  { id: 2, startX: 40, startY: 42, dx: 22, dy: -16, duration: 6.9, delay: 1.0 },
  { id: 3, startX: 16, startY: 68, dx: 30, dy: -20, duration: 9.0, delay: 0.3 },
  { id: 4, startX: 76, startY: 74, dx: -28, dy: -15, duration: 7.8, delay: 0.8 },
];

const BUTTERFLY_COLORS = ['#f0ac3c', '#d86c91', '#b52635', '#f6c978', '#7d1f46'];

function FlappingButterfly({ color }: { color: string }) {
  return (
    <motion.svg
      width="40"
      height="30"
      viewBox="0 0 36 28"
      fill="none"
      aria-hidden="true"
      className="overflow-visible"
    >
      <motion.g
        style={{ transformOrigin: '18px 14px' }}
        animate={{ scaleX: [1, 0.28, 1] }}
        transition={{ duration: 0.34, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M18 14C13 4 2 2 2 10C2 16 10 17 18 14Z" fill={color} fillOpacity="0.95" />
        <path d="M18 14C23 4 34 2 34 10C34 16 26 17 18 14Z" fill={color} fillOpacity="0.95" />
        <path d="M18 15C13 17 7 23 11 26C14 28 17 22 18 15Z" fill={color} fillOpacity="0.82" />
        <path d="M18 15C23 17 29 23 25 26C22 28 19 22 18 15Z" fill={color} fillOpacity="0.82" />
      </motion.g>
      <ellipse cx="18" cy="14" rx="1.4" ry="6" fill="#22101f" />
    </motion.svg>
  );
}

export function PolaroidsSection({ content }: PolaroidsSectionProps) {
  const [activePolaroid, setActivePolaroid] = useState<number | null>(null);
  const [activeRibbonIdx, setActiveRibbonIdx] = useState<number | null>(null);
  const [caughtIds, setCaughtIds] = useState<number[]>([]);
  const [topCard, setTopCard] = useState<number>(0);
  const [winNoteDismissed, setWinNoteDismissed] = useState(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const draggedRef = useRef<boolean>(false);

  const allCaught = caughtIds.length === 5;

  const catchButterfly = (id: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;

    setCaughtIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      if (!prefersReduced) {
        if (next.length === 5) {
          confetti({
            particleCount: 95,
            spread: 100,
            origin: { y: 0.5 },
            colors: ['#f0ac3c', '#f6c978', '#ef476f', '#7d1f46'],
          });
        } else {
          confetti({
            particleCount: 22,
            spread: 55,
            startVelocity: 20,
            scalar: 0.72,
            origin: { x: ox, y: oy },
            colors: ['#f0ac3c', '#f6c978', '#ef476f'],
          });
        }
      }
      return next;
    });
  };

  return (
    <div className="space-y-20 sm:space-y-28">
      {/* 3. Warm Cream Editorial Hero + Curved B&W→Color Photo Ribbon Loop */}
      <section className="relative pt-14 sm:pt-20 pb-10 overflow-hidden">
        <div className="max-w-6xl mx-auto px-5 sm:px-10">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#7d1f46]/75 font-semibold mb-4">
            2 January 2027 · For Tahita
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Editorial Display Title matching video */}
            <div className="lg:col-span-5 space-y-5 relative z-20">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, ease: CINEMA_EASE }}
                className="font-display font-semibold text-5xl sm:text-7xl leading-[0.98] tracking-tight text-[#22101f]"
              >
                Happy
                <br />
                Birthday
                <br />
                <span className="text-[#d99026] italic">Tahu</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.8 }}
                className="text-sm sm:text-base text-[#22101f]/75 leading-relaxed max-w-sm"
              >
                {content.heroSubtitle}
              </motion.p>

              <p className="text-xs text-[#7d1f46]/70 font-medium">
                Hover or tap any photo in the ribbon to bring it into color
              </p>
            </div>

            {/* Curved figure-8 / loop ribbon on desktop */}
            <div className="hidden lg:block lg:col-span-7 relative h-[410px]">
              {/* Soft guide thread under ribbon */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
              >
                <path
                  d="M 2 76 C 28 65, 58 45, 51 23 C 46 8, 36 16, 44 34 C 52 54, 72 60, 99 44"
                  fill="none"
                  stroke="#d99026"
                  strokeWidth="0.6"
                  strokeDasharray="1.5 1.5"
                />
              </svg>

              {RIBBON_NODES.map((node, idx) => {
                const isLit = activeRibbonIdx === idx;
                return (
                  <motion.button
                    key={idx}
                    type="button"
                    onMouseEnter={() => setActiveRibbonIdx(idx)}
                    onMouseLeave={() => setActiveRibbonIdx(null)}
                    onClick={() => setActiveRibbonIdx(isLit ? null : idx)}
                    initial={{ opacity: 0, scale: 0.72, rotate: node.rot }}
                    animate={{ opacity: 1, scale: isLit ? 1.28 : 1, rotate: isLit ? 0 : node.rot }}
                    transition={{
                      opacity: { delay: 0.1 + idx * 0.045, duration: 0.55 },
                      scale: SILK_SPRING,
                      rotate: SILK_SPRING,
                    }}
                    style={{
                      left: `${node.x}%`,
                      top: `${node.y}%`,
                      zIndex: isLit ? 30 : 10 + idx,
                    }}
                    aria-label={content.galleryCaptions[node.photo - 1] || `Memory ${node.photo}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-[78px] h-[94px] bg-white p-1.5 pb-3 rounded-[4px] shadow-[0_12px_26px_rgba(34,16,31,0.18)] cursor-pointer transition-shadow hover:shadow-[0_20px_38px_rgba(34,16,31,0.28)]"
                  >
                    <div
                      className={`w-full h-full overflow-hidden rounded-[2px] transition-all duration-500 ${
                        isLit ? 'grayscale-0 contrast-105' : 'grayscale contrast-100'
                      }`}
                    >
                      <PhotoFrame
                        index={node.photo}
                        alt={content.galleryCaptions[node.photo - 1] || `Memory ${node.photo}`}
                        className="w-full h-full object-cover"
                        eager={idx < 6}
                      />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Mobile / Tablet curved ribbon strip (zero horizontal overflow) */}
          <div className="lg:hidden mt-8 -mx-5 overflow-hidden py-4">
            <motion.div
              initial={{ x: '0%' }}
              animate={{ x: ['0%', '-46%', '0%'] }}
              transition={{ duration: 24, ease: [0.45, 0.05, 0.55, 0.95], repeat: 0 }}
              className="flex items-center gap-3 w-max px-5"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((num, idx) => {
                const isLit = activeRibbonIdx === idx;
                const offset = idx % 2 === 0 ? '-translate-y-2 -rotate-3' : 'translate-y-2 rotate-3';
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setActiveRibbonIdx(isLit ? null : idx)}
                    className={`w-24 sm:w-28 bg-white p-1.5 pb-4 rounded-[4px] shadow-[0_10px_22px_rgba(34,16,31,0.16)] transition-transform duration-300 cursor-pointer ${offset} ${
                      isLit ? 'scale-110 rotate-0 z-20' : ''
                    }`}
                  >
                    <div
                      className={`aspect-[4/5] w-full overflow-hidden rounded-[2px] transition-all duration-500 ${
                        isLit ? 'grayscale-0' : 'grayscale'
                      }`}
                    >
                      <PhotoFrame
                        index={num}
                        alt={content.galleryCaptions[num - 1] || `Memory ${num}`}
                        className="w-full h-full object-cover"
                        eager={num <= 4}
                      />
                    </div>
                  </button>
                );
              })}
            </motion.div>
          </div>

          <p className="text-center font-script text-xl sm:text-2xl text-[#7d1f46] mt-6">
            {content.ribbonCaption}
          </p>
        </div>
      </section>

      {/* 4. Draggable Polaroids Board + Heart Stickers + 5 Butterflies */}
      <section className="relative max-w-5xl mx-auto px-5 py-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.8, ease: CINEMA_EASE }}
          className="text-center space-y-2 mb-12"
        >
          <p className="font-script text-2xl sm:text-3xl text-[#d99026]">Pinboard of memories</p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#22101f]">
            Moments in Polaroid
          </h2>
          <p className="text-xs sm:text-sm text-[#22101f]/65">
            Drag any polaroid around · Tap to read a secret note · Catch all 5 butterflies
          </p>
          <motion.p
            key={allCaught ? 'win' : caughtIds.length}
            initial={{ opacity: 0.5, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`font-display text-sm tabular-nums pt-1 ${
              allCaught ? 'text-[#7d1f46] font-semibold' : 'text-[#d99026]'
            }`}
          >
            {allCaught
              ? content.butterflyWinMessage
              : `Butterflies caught: ${caughtIds.length} / 5`}
          </motion.p>
        </motion.div>

        <div ref={boardRef} className="relative min-h-[420px]">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-10">
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const cfg = POLAROID_LAYOUT[idx];
              return (
                <motion.div
                  key={idx}
                  drag
                  dragConstraints={boardRef}
                  dragElastic={0.18}
                  dragMomentum={false}
                  onDragStart={() => {
                    draggedRef.current = true;
                    setTopCard(idx);
                  }}
                  onDragEnd={() => {
                    window.setTimeout(() => {
                      draggedRef.current = false;
                    }, 120);
                  }}
                  onClick={() => {
                    if (!draggedRef.current) setActivePolaroid(idx);
                  }}
                  initial={{ opacity: 0, y: 34, rotate: cfg.rotate * 1.4 }}
                  whileInView={{ opacity: 1, y: 0, rotate: cfg.rotate }}
                  viewport={REVEAL_VIEWPORT}
                  whileDrag={{ scale: 1.07, rotate: 0, cursor: 'grabbing' }}
                  whileHover={{ scale: 1.04, rotate: 0, y: -4, transition: SILK_SPRING }}
                  style={{ zIndex: topCard === idx ? 25 : 10 + idx }}
                  className="relative bg-white p-2.5 pb-6 sm:p-3 sm:pb-8 rounded-[4px] shadow-[0_18px_38px_rgba(34,16,31,0.16)] border border-[#22101f]/8 cursor-grab select-none touch-none"
                >
                  {/* Washi tape pin */}
                  <span
                    aria-hidden="true"
                    style={{ transform: `translateX(-50%) rotate(${cfg.tapeRot}deg)` }}
                    className="washi-tape pointer-events-none absolute -top-2.5 left-1/2 w-14 h-5 rounded-[2px] z-20"
                  />

                  {/* Tiny red heart sticker */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute ${cfg.heartPos} w-7 h-7 rounded-full bg-white shadow-md flex items-center justify-center z-20`}
                  >
                    <Heart className="w-3.5 h-3.5 fill-[#ef476f] text-[#ef476f]" />
                  </span>

                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#efe4df] pointer-events-none">
                    <PhotoFrame
                      index={idx + 1}
                      alt={content.polaroidCaptions[idx] || `Polaroid ${idx + 1}`}
                      caption={content.polaroidCaptions[idx]}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="font-script text-lg sm:text-xl text-[#22101f] text-center mt-2.5 leading-tight px-1 pointer-events-none">
                    {content.polaroidCaptions[idx]}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Five interactive flapping butterflies */}
          <div className="pointer-events-none absolute inset-0 overflow-visible z-30">
            {BUTTERFLY_PATHS.map((b) => {
              const caught = caughtIds.includes(b.id);
              return (
                <AnimatePresence key={b.id}>
                  {!caught && (
                    <motion.button
                      type="button"
                      onClick={(e) => catchButterfly(b.id, e)}
                      aria-label={`Catch butterfly ${b.id + 1}`}
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{
                        opacity: 1,
                        scale: [1, 1.08, 1],
                        x: [0, `${b.dx}%`, `${-b.dx * 0.45}%`, 0],
                        y: [0, `${b.dy}%`, `${-b.dy * 0.55}%`, 0],
                        rotate: [-10, 12, -8, -10],
                      }}
                      exit={{ opacity: 0, scale: 1.9, filter: 'blur(4px)' }}
                      transition={{
                        duration: b.duration,
                        delay: b.delay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      style={{
                        position: 'absolute',
                        left: `${b.startX}%`,
                        top: `${b.startY}%`,
                      }}
                      className="pointer-events-auto min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer drop-shadow-[0_6px_14px_rgba(34,16,31,0.28)] focus-visible:outline-2 focus-visible:outline-[#d99026] rounded-full"
                    >
                      <FlappingButterfly color={BUTTERFLY_COLORS[b.id]} />
                    </motion.button>
                  )}
                </AnimatePresence>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dark frosted love note popup when catching all 5 butterflies (matches reference video!) */}
      <AnimatePresence>
        {allCaught && !winNoteDismissed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#120710]/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Butterfly secret note"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.35, ease: CINEMA_EASE }}
              className="relative max-w-sm w-full rounded-2xl bg-[#181016]/95 border border-[#f0ac3c]/40 p-6 text-[#f7f0ee] shadow-[0_28px_70px_rgba(0,0,0,0.65)] space-y-3"
            >
              <div className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-[#f0ac3c]">
                <span>5 / 5 Caught</span>
                <button
                  type="button"
                  onClick={() => setWinNoteDismissed(true)}
                  className="text-[#f7f0ee]/70 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
              <p className="font-script text-2xl sm:text-3xl leading-snug text-[#fff6ea]">
                {content.butterflyWinMessage}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dark frosted love note modal when tapping any polaroid */}
      <AnimatePresence>
        {activePolaroid !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#120710]/70 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Love note"
          >
            <div
              className="absolute inset-0"
              onClick={() => setActivePolaroid(null)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ duration: 0.35, ease: CINEMA_EASE }}
              className="relative z-10 max-w-sm w-full bg-[#1a0f18]/96 border border-[#f0ac3c]/35 text-[#f7f0ee] rounded-2xl p-6 shadow-[0_28px_70px_rgba(0,0,0,0.65)] space-y-4"
            >
              <button
                type="button"
                onClick={() => setActivePolaroid(null)}
                aria-label="Close love note"
                className="absolute top-3 right-3 min-w-[40px] min-h-[40px] flex items-center justify-center text-[#f7f0ee]/65 hover:text-[#f0ac3c] rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#2f172b]">
                <PhotoFrame
                  index={activePolaroid + 1}
                  alt={content.polaroidCaptions[activePolaroid] || 'Memory'}
                  caption={content.polaroidCaptions[activePolaroid]}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-script text-3xl text-[#f6c978] text-center">
                {content.polaroidCaptions[activePolaroid]}
              </h3>
              <p className="text-sm leading-relaxed text-[#f7f0ee]/88 text-center">
                {content.polaroidNotes[activePolaroid]}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
