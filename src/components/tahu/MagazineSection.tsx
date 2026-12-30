import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Music2 } from 'lucide-react';
import { ASSETS, type BirthdayContent } from '../../lib/content';
import { CINEMA_EASE, REVEAL_VIEWPORT } from '../../lib/motion';
import { PhotoFrame } from '../PhotoFrame';

interface MagazineSectionProps {
  content: BirthdayContent;
}

const PAGE_TITLES = [
  'Cover',
  'Contents',
  'Why I love you',
  'Her smile',
  'Us',
  'Things about Tahu',
  'A letter for you',
  'Our promises',
  'Photo diary',
  'To many more',
];

// Heart-shaped mini-mosaic positions (percentages) inspired by the video's magazine spread
const HEART_COLLAGE = [
  { x: 26, y: 20, photo: 1 },
  { x: 42, y: 15, photo: 2 },
  { x: 58, y: 15, photo: 3 },
  { x: 74, y: 20, photo: 4 },
  { x: 18, y: 38, photo: 5 },
  { x: 34, y: 36, photo: 6 },
  { x: 50, y: 33, photo: 7 },
  { x: 66, y: 36, photo: 8 },
  { x: 82, y: 38, photo: 9 },
  { x: 28, y: 56, photo: 10 },
  { x: 44, y: 56, photo: 11 },
  { x: 60, y: 56, photo: 12 },
  { x: 74, y: 56, photo: 1 },
  { x: 40, y: 74, photo: 2 },
  { x: 58, y: 74, photo: 3 },
  { x: 50, y: 88, photo: 4 },
];

export function MagazineSection({ content }: MagazineSectionProps) {
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStartX = useRef<number | null>(null);

  const goToPage = (target: number) => {
    const clamped = Math.max(0, Math.min(PAGE_TITLES.length - 1, target));
    if (clamped === page) return;
    setDirection(clamped > page ? 1 : -1);
    setPage(clamped);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) goToPage(page + 1);
      else goToPage(page - 1);
    }
  };

  const renderPageContent = (index: number) => {
    switch (index) {
      case 0:
        return (
          <div className="relative h-full flex flex-col justify-between p-6 text-[#f7f0ee] overflow-hidden rounded-r-xl rounded-l-sm bg-[#22101f]">
            <motion.img
              initial={{ scale: 1.07 }}
              animate={{ scale: 1 }}
              transition={{ duration: 4.5, ease: 'easeOut' }}
              src={ASSETS.magazineCover}
              alt="Velvet roses and marigold flowers beside a vintage brass candlestick"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#22101f]/75 via-[#22101f]/20 to-[#22101f]/90" />
            <div className="relative z-10 text-center pt-1">
              <div className="flex items-center justify-between text-[9px] tracking-[0.22em] uppercase text-[#f6c978]/90 mb-1">
                <span>Issue 01</span>
                <span>2 Jan 2027</span>
              </div>
              <h3 className="font-display text-6xl sm:text-7xl font-semibold tracking-[0.06em] text-[#fdf6ee] drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]">
                TAHU
              </h3>
            </div>
            <div className="relative z-10 text-center space-y-1 pb-2">
              <p className="font-display text-2xl sm:text-3xl tracking-[0.14em] uppercase text-[#f7f0ee]">
                Birthday
              </p>
              <p className="font-script text-2xl text-[#f6c978]">Special Edition</p>
              <p className="text-[11px] text-[#f7f0ee]/82">{content.magazineSubtitle}</p>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="h-full p-5 sm:p-7 flex flex-col justify-between bg-[#fdfaf5]">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#7d1f46] font-semibold">
                Issue 01 · Table of Contents
              </p>
              <h3 className="font-display text-2xl sm:text-3xl text-[#22101f] mt-1">
                Inside this issue
              </h3>
            </div>

            <div className="grid grid-cols-12 gap-3 my-2 items-center">
              <ol className="col-span-7 divide-y divide-[#22101f]/10">
                {PAGE_TITLES.slice(2).map((title, idx) => (
                  <li key={title}>
                    <button
                      type="button"
                      onClick={() => goToPage(idx + 2)}
                      className="w-full py-1.5 flex items-center justify-between text-left hover:text-[#7d1f46] transition-colors cursor-pointer"
                    >
                      <span className="text-xs font-medium text-[#22101f] truncate pr-2">
                        {title}
                      </span>
                      <span className="font-display text-xs tabular-nums text-[#d99026] font-semibold">
                        {String(idx + 3).padStart(2, '0')}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="col-span-5 grid grid-cols-2 gap-1.5">
                {[1, 2, 3, 4].map((p) => (
                  <div key={p} className="aspect-[3/4] rounded overflow-hidden bg-[#efe4df]">
                    <PhotoFrame index={p} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>

            <p className="font-script text-xl text-[#7d1f46]">Curated with love, for you.</p>
          </div>
        );

      case 2:
        return (
          <div className="h-full p-6 sm:p-7 flex flex-col justify-between bg-[#fdfaf5]">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#d99026] font-bold">
                Page 03
              </p>
              <h3 className="font-display text-3xl text-[#22101f] mt-1">Why I love you</h3>
            </div>
            <ul className="space-y-2.5 my-3 overflow-y-auto pr-1">
              {content.reasons.map((reason, idx) => (
                <motion.li
                  key={idx}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + idx * 0.05, duration: 0.35 }}
                  className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed text-[#22101f]/85"
                >
                  <span className="font-display text-[#7d1f46] font-semibold tabular-nums shrink-0">
                    {idx + 1}.
                  </span>
                  <span>{reason}</span>
                </motion.li>
              ))}
            </ul>
            <div className="h-px bg-[#22101f]/12" />
          </div>
        );

      case 3:
        return (
          <div className="h-full p-6 sm:p-7 flex flex-col justify-between gap-3 bg-[#fdfaf5]">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#d99026] font-bold">
                Page 04
              </p>
              <h3 className="font-display text-3xl text-[#22101f] mt-1">Her smile</h3>
            </div>
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#efe4df] shrink-0 shadow-sm">
              <PhotoFrame index={3} alt="Her smile" caption="Her smile" className="w-full h-full object-cover" />
            </div>
            <div className="space-y-1">
              <p className="font-script text-2xl text-[#7d1f46]">{content.herSmileTitle}</p>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[#22101f]/82">
                {content.herSmileBody}
              </p>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="h-full p-6 sm:p-7 flex flex-col justify-between gap-3 bg-[#fdfaf5]">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#d99026] font-bold">
                Page 05 · Soundtrack of Us
              </p>
              <h3 className="font-display text-3xl text-[#22101f] mt-1">Us</h3>
            </div>

            {/* Sleek dark mini-player memory card inside magazine spread like video */}
            <div className="rounded-2xl bg-[#181016] text-[#f7f0ee] p-3.5 shadow-lg space-y-3">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#2f172b]">
                <PhotoFrame index={5} alt="Us" caption="Us" className="w-full h-full object-cover" />
              </div>
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="min-w-0">
                  <p className="font-display text-base text-[#fdf6ee] truncate">{content.usTitle}</p>
                  <p className="text-[10px] text-[#f6c978]/85">Favorite memory · On repeat</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#f0ac3c] text-[#22101f] flex items-center justify-center shrink-0">
                  <Music2 className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <div className="h-1 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full w-2/3 rounded-full bg-[#f0ac3c]" />
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#22101f]/82">{content.usBody}</p>
          </div>
        );

      case 5:
        return (
          <div className="h-full p-6 sm:p-7 flex flex-col justify-between bg-[#fdfaf5]">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#d99026] font-bold">
                Page 06
              </p>
              <h3 className="font-display text-3xl text-[#22101f] mt-1">Things about Tahu</h3>
            </div>
            <ul className="space-y-3 my-3 overflow-y-auto pr-1">
              {content.thingsAboutTahu.map((item, idx) => (
                <motion.li
                  key={idx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + idx * 0.05, duration: 0.35 }}
                  className="text-xs sm:text-[13px] leading-relaxed text-[#22101f]/85 pb-2 border-b border-[#22101f]/10 last:border-0"
                >
                  {item}
                </motion.li>
              ))}
            </ul>
            <p className="font-script text-xl text-[#7d1f46]">Every little detail matters.</p>
          </div>
        );

      case 6:
        return (
          <div className="h-full p-6 sm:p-7 flex flex-col justify-between bg-[#fdfaf5]">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#d99026] font-bold">
                Page 07
              </p>
              <h3 className="font-display text-2xl sm:text-3xl text-[#22101f] mt-1">
                A letter for you
              </h3>
            </div>
            <div className="my-2 overflow-y-auto pr-1 space-y-2.5 text-xs sm:text-[13px] leading-relaxed text-[#22101f]/85">
              <p className="font-script text-2xl text-[#7d1f46]">{content.letterGreeting}</p>
              {content.letterBody.split(/\n\n+/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <p className="font-script text-2xl text-[#22101f]">{content.letterSignOff}</p>
          </div>
        );

      case 7:
        return (
          <div className="h-full p-5 sm:p-6 flex flex-col justify-between bg-[#fdfaf5]">
            <div className="text-center">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#d99026] font-bold">
                Page 08 · Our Promises
              </p>
              <h3 className="font-display text-2xl text-[#22101f]">My only love</h3>
            </div>

            {/* Heart-shaped photo mosaic matching reference video */}
            <div className="relative h-[220px] sm:h-[245px] w-full my-1">
              {HEART_COLLAGE.map((cell, i) => (
                <div
                  key={i}
                  style={{ left: `${cell.x}%`, top: `${cell.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-[38px] h-[38px] sm:w-[44px] sm:h-[44px] rounded-[4px] overflow-hidden shadow-sm border border-white bg-[#efe4df]"
                >
                  <PhotoFrame index={cell.photo} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>

            <ol className="space-y-1 text-[11px] leading-snug text-[#22101f]/82 max-h-[118px] overflow-y-auto pr-1">
              {content.promises.map((promise, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-display text-[#d99026] font-bold shrink-0">
                    0{idx + 1}
                  </span>
                  <span>{promise}</span>
                </li>
              ))}
            </ol>
          </div>
        );

      case 8:
        return (
          <div className="h-full p-5 sm:p-7 flex flex-col justify-between bg-[#fdfaf5]">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#d99026] font-bold">
                Page 09
              </p>
              <h3 className="font-display text-3xl text-[#22101f] mt-1">Photo diary</h3>
            </div>
            <div className="grid grid-cols-2 gap-3 my-2">
              {[7, 8, 9, 10].map((photoIdx, i) => (
                <div key={photoIdx} className="space-y-1">
                  <div className="aspect-square overflow-hidden rounded-md bg-[#efe4df]">
                    <PhotoFrame
                      index={photoIdx}
                      alt={content.photoDiaryNotes[i] || `Diary ${photoIdx}`}
                      caption={content.photoDiaryNotes[i]}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="font-script text-sm leading-tight text-[#22101f]/80 line-clamp-2">
                    {content.photoDiaryNotes[i]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return (
          <div className="h-full p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-5 bg-[#22101f] text-[#f7f0ee] rounded-r-xl rounded-l-sm">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#f0ac3c]">Page 10</p>
            <h3 className="font-display text-4xl sm:text-5xl font-semibold text-[#fdf6ee]">
              To many more
            </h3>
            <p className="text-sm leading-relaxed text-[#f7f0ee]/82 max-w-xs">
              {content.toManyMoreBody}
            </p>
            <p className="font-script text-3xl text-[#f6c978] pt-2">Happy Birthday, Tahu</p>
          </div>
        );
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.85, ease: CINEMA_EASE }}
      className="doodle-bg py-16 sm:py-24 px-5 border-y border-[#22101f]/8"
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <p className="font-script text-2xl sm:text-3xl text-[#d99026]">Collector’s Edition</p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#22101f]">
            TAHU Magazine
          </h2>
          <p className="text-xs sm:text-sm text-[#22101f]/65">
            Swipe the pages or use the bar below to flip through all 10 chapters
          </p>
        </div>

        {/* 3D Flip Book Frame */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="perspective-book mx-auto w-full max-w-[360px] sm:max-w-[420px] relative"
        >
          <div className="relative h-[500px] sm:h-[545px] w-full">
            {/* Stacked spine pages */}
            <div
              aria-hidden="true"
              className="absolute inset-y-1.5 -right-1.5 left-2 rounded-r-xl bg-[#e7dbd0] shadow-md"
            />
            <div
              aria-hidden="true"
              className="absolute inset-y-3 -right-3 left-4 rounded-r-xl bg-[#d9cac0]"
            />

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={page}
                custom={direction}
                initial={{
                  rotateY: direction > 0 ? 84 : -84,
                  opacity: 0.15,
                  scale: 0.97,
                }}
                animate={{
                  rotateY: 0,
                  opacity: 1,
                  scale: 1,
                }}
                exit={{
                  rotateY: direction > 0 ? -84 : 84,
                  opacity: 0.15,
                  scale: 0.97,
                }}
                transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: direction > 0 ? 'left center' : 'right center' }}
                className="relative w-full h-full rounded-r-xl rounded-l-sm shadow-[0_28px_60px_rgba(34,16,31,0.22)] border border-[#22101f]/12 overflow-hidden bg-[#fdfaf5]"
              >
                {/* Soft binding crease shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-[#22101f]/18 to-transparent z-20"
                />
                {renderPageContent(page)}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Sleek dark floating control pill matching reference video */}
        <div className="flex flex-col items-center gap-3">
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full bg-[#1a0f18] text-[#fdf6ee] shadow-[0_14px_34px_rgba(34,16,31,0.25)] border border-[#f0ac3c]/25">
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page === 0}
              className="inline-flex items-center gap-1 min-h-[40px] px-4 rounded-full text-xs font-semibold tracking-wider uppercase hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Back
            </button>

            <span className="px-3 text-xs tabular-nums font-medium text-[#f6c978]">
              {page + 1} / {PAGE_TITLES.length}
            </span>

            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={page === PAGE_TITLES.length - 1}
              className="sheen-hover inline-flex items-center gap-1 min-h-[40px] px-4 rounded-full bg-[#f0ac3c] text-[#22101f] hover:bg-[#f6c978] disabled:opacity-35 text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
            >
              Turn page
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5" aria-label="Page selector">
            {PAGE_TITLES.map((title, idx) => (
              <button
                key={title}
                type="button"
                aria-label={`Go to page ${idx + 1}: ${title}`}
                onClick={() => goToPage(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === page
                    ? 'w-6 bg-[#7d1f46]'
                    : 'w-1.5 bg-[#22101f]/20 hover:bg-[#22101f]/45'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
