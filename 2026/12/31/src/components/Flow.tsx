import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import type {MotionValue} from 'motion/react';
import type {Letter, Photo} from '../types';
import {IMG_BASE} from '../lib';

type Layer = 'far' | 'mid' | 'near';
const FACTOR: Record<Layer, number> = {far: 0.55, mid: 1, near: 1.5};

type Item = {photo: Photo; xm: number; y: number; w: number; h: number; layer: Layer; rot: number; float: number; delay: number};
type MonthInfo = {month: number; target: number; start: number; end: number; count: number};

const PALETTE = [
  '#fff8ee', '#fdeeec', '#fbe3df', '#fde4d2', '#f4e8d6', '#efeadd',
  '#e7f0e6', '#e3edee', '#f3e3eb', '#eedcc9', '#e9d7d3', '#f2d8d0',
];

function rng(seed: number) {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type World = {items: Item[]; months: MonthInfo[]; introX: number; endX: number; max: number; bw: number};

function buildWorld(photos: Photo[], W: number, H: number): World {
  const bw = Math.min(W * 0.86, 440);
  const step = H * 0.2;
  const byMonth: Record<number, Photo[]> = {};
  for (const p of [...photos].sort((a, b) => a.order - b.order)) (byMonth[Number(p.date.slice(5, 7))] ??= []).push(p);

  const items: Item[] = [];
  const months: MonthInfo[] = [];
  let cursor = bw / 2 + W * 0.45;
  let idx = 0;
  for (let m = 1; m <= 12; m++) {
    const list = byMonth[m] ?? [];
    const start = cursor;
    const secW = Math.max(list.length, 1.5) * step + W * 0.6;
    const firstX = start + W * 0.22;
    list.forEach((p, k) => {
      const r = rng(p.order + 17);
      const roll = r();
      const layer: Layer = roll < 0.18 ? 'far' : roll < 0.45 ? 'near' : 'mid';
      const ratio = clamp(p.w / p.h, 0.66, 1.5);
      const hero = idx % 7 === 3 && layer === 'mid';
      let h = layer === 'far' ? H * 0.2 : layer === 'near' ? H * (0.46 + r() * 0.1) : H * (0.3 + r() * 0.08) * (hero ? 1.32 : 1);
      let w = h * ratio;
      const maxW = W * 0.78;
      if (w > maxW) {
        w = maxW;
        h = w / ratio;
      }
      const top = k % 2 === 0;
      let y: number;
      if (layer === 'far') y = top ? H * 0.1 : H * 0.62;
      else if (layer === 'near') y = top ? -H * 0.06 : H * 0.56;
      else y = top ? H * (0.13 + r() * 0.06) : H * (0.5 + r() * 0.05);
      y = Math.min(y, H - 56 - Math.min(h, H * 0.34) * (layer === 'mid' ? 1 : 0.3));
      items.push({
        photo: p,
        xm: firstX + k * step + (r() - 0.5) * step * 0.5,
        y,
        w,
        h,
        layer,
        rot: (r() - 0.5) * 6,
        float: 5 + r() * 6,
        delay: r() * 4,
      });
      idx++;
    });
    months.push({
      month: m,
      target: list.length ? firstX : start + secW / 2,
      start,
      end: start + secW,
      count: list.length,
    });
    cursor += secW;
  }
  const endX = cursor + bw / 2;
  return {items, months, introX: 0, endX, max: endX, bw};
}

function useViewport() {
  const [vp, setVp] = useState({w: window.innerWidth, h: window.innerHeight});
  useEffect(() => {
    const on = () => setVp({w: window.innerWidth, h: window.innerHeight});
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return vp;
}

/* ---------- a single photo in the flow ---------- */

function Tile({item, cam, vw, onOpen}: {item: Item; cam: MotionValue<number>; vw: number; onOpen: (p: Photo) => void}) {
  const reduce = useReducedMotion();
  const f = FACTOR[item.layer];
  const focus = useTransform(cam, (c) => 1 - Math.min(Math.abs(f * (item.xm - c)) / (vw * 0.65), 1));
  const scale = useTransform(focus, [0, 1], [0.92, 1.05]);
  const opacity = useTransform(focus, [0, 0.25, 1], [item.layer === 'far' ? 0.35 : 0.55, 0.85, 1]);
  return (
    <div className="absolute" style={{left: item.xm * f - item.w / 2, top: item.y, width: item.w, height: item.h, zIndex: item.layer === 'near' ? 3 : item.layer === 'mid' ? 2 : 1}}>
      <motion.div
        className="h-full w-full"
        style={{scale, opacity, rotate: item.rot}}
        animate={reduce ? undefined : {y: [0, -item.float, 0]}}
        transition={{duration: 6 + item.float, repeat: Infinity, ease: 'easeInOut', delay: item.delay}}
      >
        <button
          type="button"
          aria-label="Xem ảnh"
          onClick={() => onOpen(item.photo)}
          className={`block h-full w-full overflow-hidden ${
            item.layer === 'mid' ? 'border-[5px] border-paper shadow-[0_8px_26px_rgba(58,42,46,0.25)]' : item.layer === 'near' ? 'shadow-[0_16px_40px_rgba(58,42,46,0.35)]' : 'blur-[1.5px]'
          }`}
        >
          <img src={IMG_BASE + item.photo.src} alt="" draggable={false} loading="lazy" className="pointer-events-none h-full w-full object-cover" />
        </button>
      </motion.div>
    </div>
  );
}

/* ---------- text blocks ---------- */

function LetterBlock({letter, width, action}: {letter: Letter; width: number; action?: React.ReactNode}) {
  return (
    <div style={{width}} className="text-ink">
      <p className="font-display italic text-wine" style={{fontSize: 'clamp(2rem, 6dvh, 3.2rem)'}}>
        {letter.greeting}
      </p>
      <div className="mt-[2.5dvh] space-y-[1.8dvh] leading-relaxed" style={{fontSize: 'clamp(14px, 2.2dvh, 17px)'}}>
        {letter.lines.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </div>
      <p className="mt-[2.5dvh] font-script text-rose" style={{fontSize: 'clamp(1.5rem, 3.5dvh, 2rem)'}}>
        {letter.signature}
      </p>
      {action}
    </div>
  );
}

/* ---------- the flow ---------- */

type Props = {
  photos: Photo[];
  opening: Letter;
  closing: Letter;
  active: boolean;
};

export default function Flow({photos, opening, closing, active}: Props) {
  const vp = useViewport();
  const reduce = useReducedMotion();
  const world = useMemo(() => buildWorld(photos, vp.w, vp.h), [photos, vp.w, vp.h]);
  const cam = useMotionValue(0);
  const [open, setOpen] = useState<Photo | null>(null);
  const [activeMonth, setActiveMonth] = useState(0);
  const [started, setStarted] = useState(false);
  const moved = useRef(false);
  const lastTouch = useRef(0);
  const inertia = useRef<{stop: () => void} | null>(null);

  const stop = useCallback(() => {
    inertia.current?.stop();
    inertia.current = null;
    lastTouch.current = performance.now();
  }, []);

  const goTo = useCallback(
    (x: number, duration = 1.6) => {
      stop();
      inertia.current = animate(cam, clamp(x, 0, world.max), {duration, ease: [0.65, 0, 0.35, 1]});
    },
    [cam, stop, world.max],
  );

  // keep the camera inside the world when the viewport changes
  useEffect(() => {
    cam.set(clamp(cam.get(), 0, world.max));
  }, [world.max, cam]);

  useMotionValueEvent(cam, 'change', (c) => {
    let cur = 0;
    for (const m of world.months) if (c >= m.start - vp.w * 0.2) cur = m.month;
    setActiveMonth((p) => (p === cur ? p : cur));
    if (c > 40) setStarted((s) => (s ? s : true));
  });

  // slow endless drift while nobody is touching it
  useAnimationFrame((_, dt) => {
    if (!active || reduce || open) return;
    if (performance.now() - lastTouch.current < 2500) return;
    const c = cam.get();
    if (c >= world.max || (c < 2 && performance.now() - lastTouch.current < 5000)) return;
    cam.set(Math.min(world.max, c + (dt / 1000) * 42));
  });

  useEffect(() => {
    if (active) lastTouch.current = performance.now();
  }, [active]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      else if (e.key === 'ArrowRight') goTo(cam.get() + vp.w * 0.6, 0.6);
      else if (e.key === 'ArrowLeft') goTo(cam.get() - vp.w * 0.6, 0.6);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, cam, vp.w]);

  const bg = useTransform(
    cam,
    [0, ...world.months.map((m) => m.target), world.max],
    [PALETTE[0], ...PALETTE, PALETTE[11]],
  );

  const layers: Layer[] = ['far', 'mid', 'near'];

  return (
    <motion.div
      className="fixed inset-0 touch-none select-none overflow-hidden"
      style={{backgroundColor: bg}}
      onPointerDown={() => {
        moved.current = false;
      }}
      onPanStart={stop}
      onPan={(_, info) => {
        if (Math.abs(info.offset.x) > 6) moved.current = true;
        cam.set(clamp(cam.get() - info.delta.x, 0, world.max));
        lastTouch.current = performance.now();
      }}
      onPanEnd={(_, info) => {
        inertia.current = animate(cam, cam.get(), {
          type: 'inertia',
          velocity: -info.velocity.x,
          min: 0,
          max: world.max,
          power: 0.9,
          timeConstant: 420,
        });
        lastTouch.current = performance.now();
      }}
      onWheel={(e) => {
        stop();
        cam.set(clamp(cam.get() + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY), 0, world.max));
      }}
      onClickCapture={(e) => {
        if (moved.current) {
          e.stopPropagation();
          e.preventDefault();
        }
      }}
    >
      {/* giant month numerals: deepest layer */}
      <motion.div className="absolute left-1/2 top-0 h-full" style={{x: useTransform(cam, (c) => -c * 0.3)}}>
        {world.months.map((m, i) => {
          const size = Math.min(vp.h * 0.5, vp.w * 0.4);
          const gap = size * 1.5;
          const lefts: number[] = [];
          world.months.forEach((mm, j) => {
            const nat = ((mm.start + mm.end) / 2) * 0.3;
            lefts[j] = j === 0 ? nat : Math.max(nat, lefts[j - 1] + gap);
          });
          return (
          <span
            key={m.month}
            aria-hidden="true"
            className="absolute top-1/2 -translate-y-1/2 font-display font-bold leading-none"
            style={{
              left: lefts[i],
              fontSize: size,
              color: 'rgba(122,31,61,0.06)',
              transform: 'translate(-50%, -50%)',
            }}
          >
            {String(m.month).padStart(2, '0')}
          </span>
          );
        })}
      </motion.div>

      {layers.map((layer) => (
        <motion.div
          key={layer}
          className="absolute left-1/2 top-0 h-full"
          style={{x: useTransform(cam, (c) => -c * FACTOR[layer])}}
        >
          {layer === 'mid' && (
            <>
              <div className="absolute top-1/2 -translate-y-1/2" style={{left: -world.bw / 2}}>
                <LetterBlock letter={opening} width={world.bw} />
              </div>
              <div className="absolute top-1/2 -translate-y-1/2" style={{left: world.endX - world.bw / 2}}>
                <LetterBlock
                  letter={closing}
                  width={world.bw}
                  action={
                    <button type="button" onClick={() => goTo(0, 4)} className="mt-[3dvh] font-display text-lg text-wine underline underline-offset-4">
                      Xem lại từ đầu ↺
                    </button>
                  }
                />
              </div>
              {/* 19/4 */}
              {world.items
                .filter((it) => it.photo.date.startsWith('2026-04-19'))
                .slice(0, 1)
                .map((it) => (
                  <motion.span
                    key="heart"
                    aria-hidden="true"
                    className="absolute text-5xl text-rose"
                    style={{left: it.xm - it.w / 2 - 40, top: it.y - 10, zIndex: 5}}
                    animate={{scale: [1, 1.3, 1]}}
                    transition={{duration: 1.3, repeat: Infinity}}
                  >
                    ♥
                  </motion.span>
                ))}
            </>
          )}
          {world.items
            .filter((it) => it.layer === layer)
            .map((it) => (
              <Tile key={it.photo.src} item={it} cam={cam} vw={vp.w} onOpen={setOpen} />
            ))}
        </motion.div>
      ))}

      {/* drag hint */}
      <AnimatePresence>
        {active && !started && (
          <motion.div
            className="pointer-events-none absolute bottom-16 left-0 right-0 text-center text-sm tracking-[0.2em] text-ink/70"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{delay: 1.2}}
          >
            <motion.span animate={{x: [0, 10, 0]}} transition={{duration: 1.4, repeat: Infinity, ease: 'easeInOut'}} className="inline-block">
              kéo để đi →
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* month ruler */}
      <nav
        className="absolute inset-x-0 bottom-0 z-20 flex justify-between px-4 pb-3 text-white mix-blend-difference"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {world.months.map((m) => (
          <button
            key={m.month}
            type="button"
            aria-label={`Tháng ${m.month}`}
            disabled={m.count === 0}
            onClick={() => goTo(m.target)}
            className="relative flex h-9 w-7 flex-col items-center justify-end text-[11px] tabular-nums disabled:opacity-30"
          >
            <span className={activeMonth === m.month ? 'text-sm font-bold' : 'opacity-70'}>{m.month}</span>
            <motion.span
              className="mt-1 h-[2px] bg-white"
              animate={{width: activeMonth === m.month ? 18 : 4}}
              transition={{type: 'spring', stiffness: 300, damping: 26}}
            />
          </button>
        ))}
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute inset-0 z-40 flex items-center justify-center bg-ink/90"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onClick={() => setOpen(null)}
            onPointerDown={(e) => e.stopPropagation()}
            onPanStart={(e) => e.stopPropagation()}
          >
            <motion.img
              src={IMG_BASE + open.src}
              alt=""
              draggable={false}
              className="max-h-full max-w-full object-contain"
              initial={{scale: 0.75, opacity: 0}}
              animate={{scale: 1, opacity: 1}}
              exit={{scale: 0.85, opacity: 0}}
              transition={{type: 'spring', stiffness: 200, damping: 22}}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
