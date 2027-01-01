import {forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState} from 'react';
import {Music, VolumeX} from 'lucide-react';

export const MUSIC_URL = import.meta.env.BASE_URL + 'assets/music.mp3';

export type MusicHandle = {play: () => void};

const MusicButton = forwardRef<MusicHandle, {enabled: boolean}>(function MusicButton({enabled}, ref) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Detect whether music.mp3 exists (and is real audio, not an HTML fallback).
  useEffect(() => {
    let cancelled = false;
    fetch(MUSIC_URL, {method: 'HEAD'})
      .then((res) => {
        const type = res.headers.get('content-type') ?? '';
        if (!cancelled) setAvailable(res.ok && type.startsWith('audio/'));
      })
      .catch(() => {
        if (!cancelled) setAvailable(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const play = useCallback(() => {
    const a = audioRef.current;
    if (!a || !available) return;
    a.play().then(() => setPlaying(true)).catch(() => {});
  }, [available]);

  useImperativeHandle(ref, () => ({play}), [play]);

  // Pause when the tab is hidden.
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) audioRef.current?.pause();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  };

  return (
    <>
      {available && (
        <audio
          ref={audioRef}
          src={MUSIC_URL}
          loop
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setAvailable(false)}
        />
      )}
      {available && enabled && (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? 'Tắt nhạc' : 'Bật nhạc'}
          aria-pressed={playing}
          className="fixed right-12 top-0 z-[70] flex h-14 w-12 items-center justify-center text-white mix-blend-difference"
        >
          <span className={playing ? 'disc-spin' : ''}>
            {playing ? <Music size={20} /> : <VolumeX size={20} />}
          </span>
        </button>
      )}
    </>
  );
});

export default MusicButton;
