import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { CheckCheck, Eye, RotateCcw, Send } from 'lucide-react';
import { ASSETS, type BirthdayContent } from '../../lib/content';
import { CINEMA_EASE, REVEAL_VIEWPORT } from '../../lib/motion';
import { PhotoFrame } from '../PhotoFrame';

interface LanyardWishChatProps {
  content: BirthdayContent;
}

function ScratchOffWish({ content }: LanyardWishChatProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);

  const paintVeil = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // Warm cream matte cover matching reference video
    ctx.fillStyle = '#f6f2ea';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle decorative hairline border inside card
    ctx.strokeStyle = 'rgba(217, 144, 38, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 20, rect.width - 40, rect.height - 40);

    // Centered editorial typography drawn onto the scratch layer
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#7d1f46';
    ctx.font = 'italic 22px "Caveat", cursive';
    ctx.fillText('Wishing you the best day', rect.width / 2, rect.height * 0.34);

    ctx.fillStyle = '#22101f';
    const titleSize = Math.max(36, Math.min(68, rect.width * 0.088));
    ctx.font = `600 ${titleSize}px "Bodoni Moda", Georgia, serif`;
    ctx.fillText('Happy Birthday', rect.width / 2, rect.height * 0.5);

    ctx.fillStyle = 'rgba(34, 16, 31, 0.68)';
    ctx.font = '400 13px "Manrope", sans-serif';
    ctx.fillText('Brush or move across to reveal your surprise', rect.width / 2, rect.height * 0.66);

    setRevealed(false);
  }, []);

  useEffect(() => {
    paintVeil();
    const onResize = () => paintVeil();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [paintVeil]);

  const eraseAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const radius = Math.max(42, rect.width * 0.085);
    const grad = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.7, 'rgba(0,0,0,0.85)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.85, ease: CINEMA_EASE }}
      className="max-w-5xl mx-auto px-4 sm:px-6 space-y-4"
    >
      <div
        ref={containerRef}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') eraseAt(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse' || isDrawingRef.current) {
            eraseAt(e.clientX, e.clientY);
          }
        }}
        onPointerDown={(e) => {
          isDrawingRef.current = true;
          eraseAt(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          isDrawingRef.current = false;
        }}
        onPointerLeave={() => {
          isDrawingRef.current = false;
        }}
        className="relative w-full h-[380px] sm:h-[460px] rounded-3xl overflow-hidden shadow-[0_28px_70px_rgba(34,16,31,0.16)] border border-[#22101f]/10 bg-[#22101f] select-none touch-pan-y cursor-crosshair"
      >
        {/* Hidden photo & wish revealed underneath */}
        <img
          src={ASSETS.letterFlatlay}
          alt="Wax-sealed ivory cotton envelope with marigold blossoms"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 opacity-45 mix-blend-soft-light">
          <PhotoFrame index={4} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#180b15]/88 via-[#180b15]/40 to-[#180b15]/25" />

        <div className="relative z-10 h-full flex flex-col items-center justify-center p-7 sm:p-12 text-center space-y-4 pointer-events-none">
          <p className="font-script text-2xl sm:text-3xl text-[#f6c978]">A Birthday Wish</p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#fdf6ee] [text-wrap:balance] drop-shadow-lg">
            {content.birthdayWishTitle}
          </h2>
          <p className="text-xs sm:text-base leading-relaxed text-[#fdf6ee]/90 max-w-xl drop-shadow">
            {content.birthdayWishBody}
          </p>
          <p className="font-script text-xl sm:text-2xl text-[#f6c978] pt-1">
            With all my love, always.
          </p>
        </div>

        {/* Interactive scratch / hover-erase cream canvas veil */}
        <canvas
          ref={canvasRef}
          aria-label="Scratch or brush to reveal birthday wish"
          className={`absolute inset-0 w-full h-full z-20 transition-opacity duration-700 ${
            revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        />
      </div>

      <div className="flex items-center justify-center gap-3">
        {!revealed ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full bg-[#22101f]/8 hover:bg-[#22101f]/14 text-xs font-semibold text-[#22101f] transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            Reveal wish
          </button>
        ) : (
          <button
            type="button"
            onClick={paintVeil}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full bg-[#22101f]/8 hover:bg-[#22101f]/14 text-xs font-semibold text-[#22101f] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Cover again
          </button>
        )}
      </div>
    </motion.section>
  );
}

export function LanyardWishChat({ content }: LanyardWishChatProps) {
  const [swingBoost, setSwingBoost] = useState(0);

  // Phone chat state
  const chatRef = useRef<HTMLDivElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const chatInView = useInView(chatRef, { once: true, amount: 0.25 });
  const [visibleCount, setVisibleCount] = useState(0);
  const [playKey, setPlayKey] = useState(0);

  useEffect(() => {
    const el = chatScrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [visibleCount]);

  useEffect(() => {
    if (!chatInView) return;
    setVisibleCount(0);
    const total = content.chatMessages.length;
    if (total === 0) return;

    const timers: number[] = [];
    for (let i = 0; i < total; i += 1) {
      timers.push(
        window.setTimeout(() => {
          setVisibleCount(i + 1);
        }, 650 + i * 1150),
      );
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [chatInView, playKey, content.chatMessages.length]);

  const handleReplay = () => {
    setVisibleCount(0);
    setPlayKey((k) => k + 1);
  };

  return (
    <div className="space-y-20 sm:space-y-28">
      {/* 9. Interactive Scratch-Off / Hover-Erase Birthday Wish (exact video flow!) */}
      <ScratchOffWish content={content} />

      {/* 8. Swinging Cream Mandala Lanyard ID Card matching reference video */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={REVEAL_VIEWPORT}
        transition={{ duration: 0.85, ease: CINEMA_EASE }}
        className="doodle-bg py-16 sm:py-24 px-5 flex flex-col items-center border-t border-[#22101f]/8"
      >
        <p className="text-[11px] tracking-[0.26em] uppercase text-[#7d1f46] font-semibold mb-4">
          Official Birthday Pass
        </p>

        <div className="relative flex flex-col items-center">
          {/* Dark strap anchor */}
          <div className="w-3.5 h-3.5 rounded-full bg-[#1a1518] shadow-md z-10" />

          <motion.button
            type="button"
            key={swingBoost}
            onClick={() => setSwingBoost((s) => s + 1)}
            aria-label="Tap to swing Tahu's ID card"
            initial={{ rotate: swingBoost > 0 ? 14 : -4 }}
            animate={{ rotate: [-4.5, 4.5, -2.8, 2.8, -4.5] }}
            transition={{
              duration: 5.6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ transformOrigin: 'top center' }}
            className="flex flex-col items-center cursor-pointer focus-visible:outline-none"
          >
            {/* V-shaped dark woven lanyard strap */}
            <svg
              width="120"
              height="92"
              viewBox="0 0 120 92"
              fill="none"
              aria-hidden="true"
              className="-mt-2"
            >
              <path d="M56 0 L38 88" stroke="#181316" strokeWidth="13" strokeLinecap="butt" />
              <path d="M64 0 L82 88" stroke="#221c20" strokeWidth="13" strokeLinecap="butt" />
              <rect x="44" y="76" width="32" height="14" rx="4" fill="#c9a87c" />
            </svg>

            {/* Cream Frosted Pass with Mandala Line-Art & Corner Photo */}
            <div className="sheen-hover relative w-[270px] sm:w-[300px] h-[360px] sm:h-[395px] -mt-1.5 rounded-2xl bg-[#fbf7ef] border border-[#e3d2b6] shadow-[0_28px_56px_rgba(34,16,31,0.2)] overflow-hidden p-5 text-left flex flex-col justify-between">
              {/* Decorative geometric gold mandala SVG */}
              <svg
                viewBox="0 0 200 200"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -bottom-10 w-56 h-56 opacity-22 text-[#c98b2c]"
              >
                <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="1" />
                <circle cx="100" cy="100" r="68" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
                <circle cx="100" cy="100" r="46" stroke="currentColor" strokeWidth="1" />
                <circle cx="100" cy="100" r="24" stroke="currentColor" strokeWidth="1" />
                {Array.from({ length: 12 }, (_, i) => (
                  <g key={i} transform={`rotate(${i * 30} 100 100)`}>
                    <path
                      d="M100 10 Q116 40 100 72 Q84 40 100 10 Z"
                      stroke="currentColor"
                      strokeWidth="1"
                    />
                  </g>
                ))}
              </svg>

              {/* Card slot hole */}
              <div className="w-12 h-2.5 mx-auto rounded-full bg-[#22101f]/12 mb-2" />

              {/* Top typography */}
              <div className="space-y-1 relative z-10">
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#c98b2c] font-bold">
                  Happy Birthday
                </p>
                <h3 className="font-display text-4xl font-semibold text-[#22101f] leading-tight">
                  {content.lanyardTitle}
                </h3>
                <p className="font-script text-2xl text-[#7d1f46]">
                  {content.lanyardSubtitle}
                </p>
              </div>

              {/* Bottom inset portrait matching video */}
              <div className="relative z-10 flex items-end justify-between gap-3 pt-4">
                <div className="space-y-0.5 text-[10px] text-[#22101f]/60 font-medium">
                  <p>ID: 0102-2027</p>
                  <p>VIP · Always</p>
                </div>
                <div className="w-28 h-28 rounded-xl overflow-hidden border-2 border-white shadow-md bg-[#efe4df] shrink-0">
                  <PhotoFrame
                    index={2}
                    alt={content.lanyardTitle}
                    caption="Tahu"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </motion.button>
        </div>

        <p className="text-xs text-[#22101f]/55 mt-6">Tap the pass to give it a gentle swing</p>
      </motion.section>

      {/* 10. Glossy Black iPhone Mockup on Sunset Gradient Stage matching reference video */}
      <motion.section
        ref={chatRef}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={REVEAL_VIEWPORT}
        transition={{ duration: 0.85, ease: CINEMA_EASE }}
        className="relative py-20 sm:py-28 px-5 overflow-hidden"
        style={{
          background:
            'linear-gradient(125deg, #c28d7b 0%, #6d5260 36%, #3f4b61 72%, #6e929e 100%)',
        }}
      >
        <div className="max-w-md mx-auto space-y-6 relative z-10">
          <div className="text-center space-y-1.5">
            <p className="font-script text-2xl sm:text-3xl text-[#f8d794]">Midnight note</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#fff8f0]">
              Messages for You
            </h2>
          </div>

          {/* Glossy Black iPhone Bezel */}
          <div className="mx-auto w-full max-w-[332px] rounded-[46px] bg-[#0e0b0d] border-[7px] border-[#292327] shadow-[0_36px_84px_rgba(12,6,14,0.62)] overflow-hidden">
            {/* Dynamic Island & Status Bar */}
            <div className="bg-[#0e0b0d] px-6 pt-3 pb-1.5 flex items-center justify-between text-[10px] font-semibold text-white/80">
              <span>12:00</span>
              <div className="w-20 h-5 rounded-full bg-black border border-white/10" />
              <span>5G</span>
            </div>

            {/* Chat Contact Header */}
            <div className="px-4 py-3 border-b border-white/10 bg-[#141013] flex items-center gap-3">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-[#f6c978]/50 shrink-0">
                <PhotoFrame index={1} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="text-left min-w-0">
                <p className="text-sm font-semibold text-white leading-tight truncate">
                  {content.chatHeader} ♥
                </p>
                <p className="text-[10px] text-[#f6c978]">Online · 2 January 2027</p>
              </div>
            </div>

            {/* Messages Feed */}
            <div
              ref={chatScrollRef}
              className="min-h-[380px] max-h-[430px] overflow-y-auto px-3.5 py-4 space-y-2.5 bg-[#0f0c0e]"
            >
              <div className="text-center pb-2">
                <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[10px] tracking-[0.14em] uppercase text-white/70">
                  Today · 12:00 AM
                </span>
              </div>

              {content.chatMessages.slice(0, visibleCount).map((msg, idx) => {
                const isMe = msg.sender === 'me';
                return (
                  <motion.div
                    key={`${playKey}-${idx}`}
                    initial={{ opacity: 0, y: 12, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[84%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed shadow-sm ${
                        isMe
                          ? 'bg-[#f4d58d] text-[#22101f] font-medium rounded-br-sm'
                          : 'bg-[#251f23] text-[#fdf6ee] rounded-bl-sm border border-white/10'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[9px] text-white/45 mt-1 px-1 tabular-nums">
                      {msg.time}
                      {isMe && <CheckCheck className="w-3 h-3 text-[#f4d58d]/75" aria-hidden="true" />}
                    </span>
                  </motion.div>
                );
              })}

              {chatInView && visibleCount < content.chatMessages.length && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-2xl bg-[#251f23] border border-white/10"
                  aria-label="Typing"
                >
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                      transition={{
                        duration: 0.85,
                        delay: dot * 0.16,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="w-1.5 h-1.5 rounded-full bg-[#f4d58d]"
                    />
                  ))}
                </motion.div>
              )}
            </div>

            {/* Bottom Composer Bar */}
            <div className="bg-[#141013] px-3 py-2.5 border-t border-white/10 flex items-center gap-2">
              <div className="flex-1 h-9 px-3.5 rounded-full bg-white/8 text-[11px] text-white/50 flex items-center">
                Happy Birthday, Tahu…
              </div>
              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay messages"
                className="w-9 h-9 rounded-full bg-[#f4d58d] text-[#22101f] flex items-center justify-center shrink-0 hover:bg-[#f8df9f] transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-[#0e0b0d] pb-2 pt-1 flex justify-center">
              <div className="w-28 h-1 rounded-full bg-white/25" />
            </div>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={handleReplay}
              className="sheen-hover inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#141013]/85 backdrop-blur-md border border-[#f4d58d]/45 text-sm font-medium text-[#f4d58d] hover:bg-[#141013] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Read it again
            </button>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
