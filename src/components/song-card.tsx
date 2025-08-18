'use client';

import Image from 'next/image';
import type { Song } from '@/lib/types';
import { useMusicPlayer } from '@/context/music-player-provider';
import { ScrollArea } from './ui/scroll-area';
import { useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { useDebouncedCallback } from 'use-debounce';

interface SongCardProps {
  song: Song;
}

export function SongCard({ song }: SongCardProps) {
  const { 
    togglePlay, 
    currentSong, 
    timedLyrics, 
    currentLyricIndex,
    isSeeking,
    setIsSeeking,
    seek,
  } = useMusicPlayer();
  const isCurrentSong = currentSong?.id === song.id;
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const activeLyricRef = useRef<HTMLParagraphElement>(null);

  const lyricsToShow = isCurrentSong ? timedLyrics : [];
  const showLyrics = isCurrentSong && lyricsToShow.length > 0;

  useEffect(() => {
    if (showLyrics && activeLyricRef.current && !isSeeking) {
      activeLyricRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentLyricIndex, showLyrics, isSeeking]);

  const debouncedSeek = useDebouncedCallback((time: number) => {
    seek(time);
    // After seeking, allow auto-scroll to resume after a delay
    setTimeout(() => setIsSeeking(false), 2000); 
  }, 200);

  const handleLyricsScroll = useCallback(() => {
    if (!scrollAreaRef.current || !showLyrics) return;

    setIsSeeking(true);

    const viewport = scrollAreaRef.current;
    const lyricElements = viewport.querySelectorAll('[data-lyric-time]') as NodeListOf<HTMLParagraphElement>;
    if (lyricElements.length === 0) return;

    const viewportCenter = viewport.scrollTop + viewport.clientHeight / 2;

    let closestLyric: { element: HTMLParagraphElement, time: number, distance: number } | null = null;

    lyricElements.forEach(elem => {
      const elemTop = elem.offsetTop - viewport.offsetTop;
      const elemCenter = elemTop + elem.clientHeight / 2;
      const distance = Math.abs(viewportCenter - elemCenter);

      if (!closestLyric || distance < closestLyric.distance) {
        const time = parseFloat(elem.dataset.lyricTime || '0');
        if (!isNaN(time)) {
          closestLyric = { element: elem, time, distance };
        }
      }
    });

    if (closestLyric) {
        debouncedSeek(closestLyric.time);
    }
  }, [showLyrics, debouncedSeek, setIsSeeking]);


  return (
    <div className="relative h-full w-full" onClick={togglePlay}>
      <Image
        src={song.coverArt}
        alt={`${song.title} cover art`}
        fill
        className="object-cover"
        data-ai-hint="album cover"
        priority
      />
      <div className={cn(
        "absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent transition-opacity duration-500",
        showLyrics && "opacity-0"
      )} />
      
      <div className={cn(
        "absolute bottom-40 left-4 right-4 text-white md:left-8 pointer-events-none transition-opacity duration-500",
        showLyrics && "opacity-0"
      )}>
        <h2 className="text-3xl font-bold md:text-5xl font-headline">
          {song.title}
        </h2>
        <p className="text-lg text-muted-foreground md:text-2xl">
          {song.artist}
        </p>
      </div>

      {showLyrics && (
         <div 
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={e => e.stopPropagation()}
        >
          <ScrollArea 
            className="h-full w-full" 
            onScroll={handleLyricsScroll}
            ref={scrollAreaRef}
          >
              <div className="container mx-auto flex min-h-[calc(100%+1px)] flex-col justify-start pt-[33vh] pb-24">
                {lyricsToShow.map((lyric, index) => (
                  <p
                    key={index}
                    ref={index === currentLyricIndex ? activeLyricRef : null}
                    data-lyric-time={lyric.time}
                    className={cn(
                      'text-center text-2xl font-bold transition-all duration-300 py-4',
                      index === currentLyricIndex ? 'text-primary scale-105' : 'text-white/60'
                    )}
                  >
                    {lyric.text}
                  </p>
                ))}
              </div>
            </ScrollArea>
        </div>
      )}
    </div>
  );
}
