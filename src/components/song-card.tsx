
'use client';

import Image from 'next/image';
import type { Song } from '@/lib/types';
import { useMusicPlayer } from '@/context/music-player-provider';
import { ScrollArea } from './ui/scroll-area';
import { useEffect, useRef, useCallback, useState } from 'react';
import { cn } from '@/lib/utils';
import { useDebouncedCallback } from 'use-debounce';
import { Button } from './ui/button';
import { Pencil, Heart } from 'lucide-react';
import { EditSongSheet } from './edit-song-sheet';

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
    toggleFavorite
  } = useMusicPlayer();
  const isCurrentSong = currentSong?.id === song.id;
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const activeLyricRef = useRef<HTMLParagraphElement>(null);
  const [showHeart, setShowHeart] = useState(false);
  const lastTap = useRef(0);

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

  const handleTap = () => {
    const now = new Date().getTime();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTap.current < DOUBLE_TAP_DELAY) {
      // Double tap
      handleDoubleTap();
    } else {
      // Single tap
      togglePlay();
    }
    lastTap.current = now;
  };

  const handleDoubleTap = () => {
    if(!isCurrentSong) return;
    toggleFavorite(song.id);
    if (!song.isFavorite) {
      setShowHeart(true);
      setTimeout(() => setShowHeart(false), 1000);
    }
  };


  return (
    <div className="relative h-full w-full" onClick={handleTap}>
      
      <div className={cn(
          "absolute top-0 left-0 right-0 z-30 pt-24 pb-8 text-white bg-gradient-to-b from-black/80 to-transparent transition-all duration-300",
          showLyrics ? "opacity-100" : "opacity-0 -translate-y-4"
        )}>
        <div className="flex flex-col items-center text-center">
            <h2 className="text-2xl font-bold font-headline">
                {song.title}
            </h2>
            <p className="text-md text-muted-foreground">
                {song.artist}
            </p>
        </div>
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 pt-24 pb-48 text-white">
        <div className="relative z-10 flex flex-col items-center justify-center text-center w-full">
            <div className={cn(
                "relative aspect-square w-full max-w-md shrink-0 rounded-lg shadow-2xl transition-all duration-500",
                showLyrics && "w-32 opacity-0"
            )}>
              <Image
                  src={song.coverArt || 'https://placehold.co/800x800.png'}
                  alt={`${song.title} cover art`}
                  fill
                  className="object-cover rounded-md"
                  data-ai-hint="album cover"
                  priority
              />
            </div>

            <div className={cn(
                "flex flex-col items-center text-center mt-6 transition-opacity duration-500 w-full",
                showLyrics && "opacity-0"
            )}>
                <div className="flex items-center gap-4">
                    <h2 className="text-3xl font-bold md:text-4xl font-headline">
                        {song.title}
                    </h2>
                    <EditSongSheet song={song}>
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-white/70 hover:text-white"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Pencil className="h-5 w-5" />
                        </Button>
                    </EditSongSheet>
                </div>
                <p className="text-lg text-muted-foreground md:text-xl">
                    {song.artist}
                </p>
            </div>
        </div>
      </div>
      
      <div 
        className="absolute top-24 right-4 z-30"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={handleDoubleTap} className="p-2">
            {(showHeart || song.isFavorite) && (
            <Heart className={cn(
                "h-8 w-8 text-red-500/80 transition-all",
                song.isFavorite && !showHeart ? "opacity-100 scale-100" : "opacity-0 scale-50",
                showHeart && "animate-in fade-in-0 zoom-in-75"
            )} fill="currentColor" />
            )}
        </button>
      </div>


      {showLyrics && (
         <div 
          className="absolute inset-0 bg-black/70 backdrop-blur-sm z-20"
          onClick={(e) => {
            e.stopPropagation(); // Prevents song pause on lyrics click
            handleTap();
          }}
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
