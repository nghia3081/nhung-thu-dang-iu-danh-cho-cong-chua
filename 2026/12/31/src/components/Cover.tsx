import {motion, useReducedMotion} from 'motion/react';
import {IMG_BASE} from '../lib';

type Props = {
  cover: {src: string; w: number; h: number};
  onOpen: () => void;
};

export default function Cover({cover, onOpen}: Props) {
  const reduce = useReducedMotion();
  return (
    <section className="relative flex h-dvh flex-col justify-end overflow-hidden bg-ink text-cream">
      <motion.img
        src={IMG_BASE + cover.src}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover"
        animate={reduce ? undefined : {scale: [1, 1.09, 1]}}
        transition={{duration: 18, repeat: Infinity, ease: 'easeInOut'}}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
      <div className="relative px-5 pb-5">
        <p className="font-script text-2xl text-peach">Năm của chúng mình</p>
        <h1 className="font-display font-bold leading-[0.85]" style={{fontSize: 'clamp(5rem, 30vw, 16rem)'}}>
          2026
        </h1>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="relative flex w-full items-center justify-between border-t border-cream/40 px-5 py-4 text-left font-display text-lg"
      >
        Mở thiệp
        <motion.span
          animate={reduce ? undefined : {x: [0, 8, 0]}}
          transition={{duration: 1.2, repeat: Infinity, ease: 'easeInOut'}}
        >
          →
        </motion.span>
      </button>
    </section>
  );
}
