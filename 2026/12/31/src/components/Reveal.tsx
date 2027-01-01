import type {ReactNode} from 'react';
import {motion, useReducedMotion} from 'motion/react';

type Props = {
  children: ReactNode;
  className?: string;
  delay?: number;
  x?: number;
};

export default function Reveal({children, className, delay = 0, x = 0}: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{opacity: 0, y: reduce ? 0 : 24, x: reduce ? 0 : x}}
      whileInView={{opacity: 1, y: 0, x: 0}}
      viewport={{once: true, margin: '-10% 0px'}}
      transition={{duration: 0.6, ease: 'easeOut', delay}}
    >
      {children}
    </motion.div>
  );
}
