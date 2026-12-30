import { useCallback, useEffect, useRef, useState } from 'react';
import { YOUTUBE_VIDEO_ID } from './content';

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (volume: number) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string,
    config: {
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: { data: number; target: YTPlayer }) => void;
      };
    },
  ) => YTPlayer;
  PlayerState?: {
    PLAYING: number;
    PAUSED: number;
    ENDED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function useYouTubePlayer(elementId = 'tahu-youtube-audio') {
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const wantPlayRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const initPlayer = () => {
      if (cancelled || playerRef.current || !window.YT?.Player) return;
      const mount = document.getElementById(elementId);
      if (!mount) return;

      playerRef.current = new window.YT.Player(elementId, {
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          modestbranding: 1,
          playsinline: 1,
          playlist: YOUTUBE_VIDEO_ID,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            readyRef.current = true;
            setIsReady(true);
            try {
              event.target.setVolume(75);
              if (wantPlayRef.current) {
                event.target.playVideo();
              }
            } catch {
              // Ignore browser autoplay restrictions until explicit tap
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            if (event.data === 1) {
              setIsPlaying(true);
            } else if (event.data === 2) {
              setIsPlaying(false);
            } else if (event.data === 0) {
              try {
                event.target.playVideo();
              } catch {
                setIsPlaying(false);
              }
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        initPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore teardown errors
      }
      playerRef.current = null;
      readyRef.current = false;
    };
  }, [elementId]);

  const startMusic = useCallback(() => {
    wantPlayRef.current = true;
    if (readyRef.current && playerRef.current) {
      try {
        playerRef.current.playVideo();
        setIsPlaying(true);
      } catch {
        // Ignore autoplay rejection
      }
    }
  }, []);

  const toggleMusic = useCallback(() => {
    if (!readyRef.current || !playerRef.current) {
      wantPlayRef.current = !wantPlayRef.current;
      return;
    }
    try {
      if (isPlaying) {
        wantPlayRef.current = false;
        playerRef.current.pauseVideo();
        setIsPlaying(false);
      } else {
        wantPlayRef.current = true;
        playerRef.current.playVideo();
        setIsPlaying(true);
      }
    } catch {
      // Ignore player state errors
    }
  }, [isPlaying]);

  return { isPlaying, isReady, startMusic, toggleMusic };
}
