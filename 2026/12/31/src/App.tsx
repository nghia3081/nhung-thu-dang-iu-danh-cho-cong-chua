import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import photosData from './data/photos.json';
import {CLOSING_LETTER, OPENING_LETTER} from './data/content';
import type {Photo} from './types';
import Cover from './components/Cover';
import Flow from './components/Flow';
import MusicButton from './components/MusicButton';
import type {MusicHandle} from './components/MusicButton';

const PHOTOS = photosData as Photo[];
const COVER_SRC = '83-em-ngoi-tren-goi-do.webp';

export default function App() {
  const [opened, setOpened] = useState(false);
  const musicRef = useRef<MusicHandle>(null);
  const cover = PHOTOS.find((p) => p.src === COVER_SRC) ?? PHOTOS[0];

  useEffect(() => {
    document.body.classList.add('locked');
    return () => document.body.classList.remove('locked');
  }, []);

  return (
    <div className="h-dvh w-full overflow-hidden">
      <Flow photos={PHOTOS} opening={OPENING_LETTER} closing={CLOSING_LETTER} active={opened} />
      <MusicButton ref={musicRef} enabled={opened} />
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="cover"
            className="fixed inset-0 z-50"
            exit={{clipPath: 'inset(0% 0% 100% 0%)'}}
            initial={{clipPath: 'inset(0% 0% 0% 0%)'}}
            transition={{duration: 1, ease: [0.76, 0, 0.24, 1]}}
          >
            <Cover
              cover={cover}
              onOpen={() => {
                musicRef.current?.play();
                setOpened(true);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
