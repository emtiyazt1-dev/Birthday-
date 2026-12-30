import { motion } from 'framer-motion';
import { CINEMA_EASE, REVEAL_VIEWPORT } from '../../lib/motion';

interface ChapterCardProps {
  numeral: string;
  label: string;
  quote: string;
}

export function ChapterCard({ numeral, label, quote }: ChapterCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.85, ease: CINEMA_EASE }}
      className="max-w-xl mx-auto px-6 py-12 sm:py-16 text-center space-y-3"
    >
      <div className="flex items-center justify-center gap-3">
        <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-[#7d1f46]/45" />
        <span className="text-[11px] tracking-[0.26em] uppercase text-[#7d1f46] font-semibold">
          Act {numeral} · {label}
        </span>
        <span className="h-[1px] w-10 bg-gradient-to-l from-transparent to-[#7d1f46]/45" />
      </div>
      <p className="font-display italic text-lg sm:text-xl text-[#22101f]/78 leading-relaxed [text-wrap:balance]">
        “{quote}”
      </p>
    </motion.div>
  );
}
