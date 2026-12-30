import { motion, useScroll, useSpring } from 'framer-motion';

const DUST_PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: (i * 19 + 7) % 94,
  top: (i * 23 + 11) % 88,
  size: i % 3 === 0 ? 4 : i % 2 === 0 ? 3 : 2,
  duration: 9 + (i % 4) * 2.5,
  delay: (i % 5) * 0.8,
  driftX: i % 2 === 0 ? 18 : -16,
}));

const PETALS = Array.from({ length: 5 }, (_, i) => ({
  id: i,
  left: 10 + i * 19,
  size: 10 + (i % 3) * 3,
  duration: 17 + i * 3,
  delay: i * 2.2,
  rot: i % 2 === 0 ? 140 : -125,
}));

export function CinematicBackdrop() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <>
      {/* Delicate gold reading progress rail along the top edge */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-gradient-to-r from-[#7d1f46] via-[#f0ac3c] to-[#7d1f46] pointer-events-none"
      />

      {/* Ambient floating marigold dust & soft rose petals over cream canvas */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-10 pointer-events-none overflow-hidden"
      >
        {DUST_PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
              willChange: 'transform, opacity',
            }}
            animate={{
              y: [0, -32, 0],
              x: [0, p.driftX, 0],
              opacity: [0.16, 0.55, 0.16],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full bg-[#e39b27]"
          />
        ))}

        {PETALS.map((petal) => (
          <motion.span
            key={petal.id}
            style={{
              left: `${petal.left}%`,
              width: petal.size,
              height: petal.size * 1.35,
              borderRadius: '60% 40% 60% 40%',
              background:
                'linear-gradient(135deg, rgba(181,38,53,0.22) 0%, rgba(125,31,70,0.08) 100%)',
              willChange: 'transform, opacity',
            }}
            initial={{ y: '-8vh', opacity: 0, rotate: 0 }}
            animate={{
              y: '108vh',
              x: [0, 26, -20, 14],
              opacity: [0, 0.6, 0.5, 0],
              rotate: [0, petal.rot],
            }}
            transition={{
              duration: petal.duration,
              delay: petal.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute top-0"
          />
        ))}

        {/* Very subtle editorial paper grain */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full opacity-[0.025] mix-blend-multiply"
        >
          <filter id="tahu-paper-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="2"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#tahu-paper-grain)" />
        </svg>
      </div>
    </>
  );
}
