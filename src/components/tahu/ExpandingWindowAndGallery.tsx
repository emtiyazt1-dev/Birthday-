import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, Grid2X2, PlaySquare, X } from 'lucide-react';
import type { BirthdayContent } from '../../lib/content';
import { CINEMA_EASE, REVEAL_VIEWPORT } from '../../lib/motion';
import { PhotoFrame } from '../PhotoFrame';

interface ExpandingWindowAndGalleryProps {
  content: BirthdayContent;
}

const MASONRY_HEIGHTS = [
  'aspect-[4/3]',
  'aspect-[3/4]',
  'aspect-square',
  'aspect-[3/4]',
  'aspect-[4/3]',
  'aspect-square',
  'aspect-[3/4]',
  'aspect-[4/3]',
  'aspect-square',
  'aspect-[4/3]',
  'aspect-[3/4]',
  'aspect-[4/3]',
];

export function ExpandingWindowAndGallery({ content }: ExpandingWindowAndGalleryProps) {
  const expandRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: expandRef,
    offset: ['start end', 'center center'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [0.68, 1]);
  const borderRadius = useTransform(scrollYProgress, [0, 1], [34, 0]);
  const innerScale = useTransform(scrollYProgress, [0, 1], [1.14, 1]);
  const captionOpacity = useTransform(scrollYProgress, [0.55, 0.95], [0, 1]);
  const captionY = useTransform(scrollYProgress, [0.55, 0.95], [18, 0]);

  const [viewMode, setViewMode] = useState<'grid' | 'carousel'>('grid');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      else if (e.key === 'ArrowLeft') setLightboxIdx((prev) => (prev === null ? null : (prev + 11) % 12));
      else if (e.key === 'ArrowRight') setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % 12));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx]);

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 6. Expanding rounded window photo -> full screen on scroll */}
      <section ref={expandRef} className="relative py-8 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.8, ease: CINEMA_EASE }}
          className="max-w-3xl mx-auto px-5 text-center mb-8 space-y-2"
        >
          <p className="font-script text-2xl sm:text-3xl text-[#d99026]">My favorite view</p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#22101f]">
            Every room lights up with you
          </h2>
        </motion.div>

        <motion.div
          style={{ scale, borderRadius }}
          className="relative w-full h-[64vh] sm:h-[82vh] overflow-hidden bg-[#22101f] mx-auto shadow-[0_28px_70px_rgba(34,16,31,0.22)]"
        >
          <motion.div style={{ scale: innerScale }} className="w-full h-full">
            <PhotoFrame
              index={12}
              alt="Tahu featured moment"
              caption={content.galleryCaptions[11] || 'Always you'}
              className="w-full h-full object-cover"
            />
          </motion.div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#1a0d17]/82 via-[#1a0d17]/28 to-transparent"
          />
          <motion.div
            style={{ opacity: captionOpacity, y: captionY }}
            className="pointer-events-none absolute inset-x-0 bottom-8 sm:bottom-12 px-6 text-center space-y-1.5"
          >
            <p className="font-script text-2xl sm:text-4xl text-[#f6c978] drop-shadow-md">
              {content.galleryCaptions[11] || 'Still, and always, you'}
            </p>
            <p className="font-display italic text-sm sm:text-lg text-[#fdf6ee]/92 drop-shadow-md">
              And somehow, every good memory begins with you.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* 7. Full-bleed Masonry Grid + Smooth Carousel Switcher (matches reference video) */}
      <section className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.8, ease: CINEMA_EASE }}
          className="max-w-5xl mx-auto px-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="space-y-1 text-center sm:text-left">
            <p className="font-script text-2xl sm:text-3xl text-[#d99026]">Twelve Frames</p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#22101f]">
              Our Gallery
            </h2>
          </div>

          <div className="flex items-center justify-center gap-1.5 p-1 rounded-full bg-[#22101f]/8 self-center sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#22101f] text-[#fdf6ee]'
                  : 'text-[#22101f]/70 hover:text-[#22101f]'
              }`}
            >
              <Grid2X2 className="w-3.5 h-3.5" aria-hidden="true" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('carousel')}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'carousel'
                  ? 'bg-[#22101f] text-[#fdf6ee]'
                  : 'text-[#22101f]/70 hover:text-[#22101f]'
              }`}
            >
              <PlaySquare className="w-3.5 h-3.5" aria-hidden="true" />
              Reel
            </button>
          </div>
        </motion.div>

        {viewMode === 'carousel' ? (
          <div className="overflow-hidden py-3">
            <div className="flex gap-4 w-max animate-marquee-slow px-4">
              {[...Array(12).keys(), ...Array(12).keys()].map((idx, loopIdx) => {
                const photoNum = idx + 1;
                const caption = content.galleryCaptions[idx] || `Memory ${photoNum}`;
                return (
                  <button
                    key={loopIdx}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative w-[240px] sm:w-[320px] aspect-[4/5] shrink-0 overflow-hidden rounded-2xl bg-[#efe4df] shadow-[0_18px_40px_rgba(34,16,31,0.16)] cursor-pointer"
                  >
                    <PhotoFrame
                      index={photoNum}
                      alt={caption}
                      caption={caption}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#160a14]/82 via-[#160a14]/20 to-transparent text-left">
                      <p className="font-script text-xl text-[#f6c978] leading-tight">{caption}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-3 sm:px-6">
            <div className="columns-2 md:columns-3 gap-2.5 sm:gap-3.5 space-y-2.5 sm:space-y-3.5">
              {Array.from({ length: 12 }, (_, idx) => {
                const photoNum = idx + 1;
                const caption = content.galleryCaptions[idx] || `Memory ${photoNum}`;
                return (
                  <motion.button
                    key={photoNum}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={REVEAL_VIEWPORT}
                    transition={{
                      delay: (idx % 3) * 0.05,
                      duration: 0.65,
                      ease: CINEMA_EASE,
                    }}
                    className="relative block w-full break-inside-avoid overflow-hidden rounded-xl bg-[#efe4df] text-left cursor-pointer group shadow-[0_10px_24px_rgba(34,16,31,0.1)]"
                  >
                    <div className={`${MASONRY_HEIGHTS[idx]} w-full overflow-hidden`}>
                      <PhotoFrame
                        index={photoNum}
                        alt={caption}
                        caption={caption}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#160a14]/82 via-[#160a14]/25 to-transparent flex items-baseline justify-between gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                      <p className="font-script text-base sm:text-lg text-[#fdf6ee] leading-tight truncate">
                        {caption}
                      </p>
                      <span className="text-[10px] font-display text-[#f6c978] tabular-nums shrink-0">
                        {String(photoNum).padStart(2, '0')}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#120710]/94 backdrop-blur-lg flex flex-col items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Gallery photo viewer"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close photo"
              className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#2f172b] text-[#f7f0ee] cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <motion.div
              key={lightboxIdx}
              initial={{ opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35, ease: CINEMA_EASE }}
              className="max-w-lg w-full aspect-[4/5] rounded-2xl overflow-hidden bg-[#2f172b] border border-[#f0ac3c]/30 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
            >
              <PhotoFrame
                index={lightboxIdx + 1}
                alt={content.galleryCaptions[lightboxIdx] || `Photo ${lightboxIdx + 1}`}
                caption={content.galleryCaptions[lightboxIdx]}
                className="w-full h-full object-cover"
              />
            </motion.div>

            <p className="font-script text-2xl text-[#f6c978] mt-4 text-center">
              {content.galleryCaptions[lightboxIdx]}
            </p>

            <div className="flex items-center gap-4 mt-4">
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 11) % 12)}
                aria-label="Previous photo"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-[#f7f0ee]/25 text-[#f7f0ee] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <span className="text-xs text-[#f7f0ee]/70 tabular-nums">
                {lightboxIdx + 1} / 12
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % 12)}
                aria-label="Next photo"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-[#f7f0ee]/25 text-[#f7f0ee] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
