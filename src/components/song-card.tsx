'use client';

import Image from 'next/image';
import type { Song } from '@/lib/types';
import { useMusicPlayer } from '@/context/music-player-provider';
import { ScrollArea } from './ui/scroll-area';
import { useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { useDebouncedCallback } from 'use-debounce';
import { Button } from './ui/button';
import { Pencil } from 'lucide-react';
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
      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 pt-24 pb-48 text-white">
        <div className="absolute inset-0 bg-black/50" />
        
        <div className="relative z-10 flex flex-col items-center justify-center text-center w-full">
            <div className={cn(
                "relative w-full max-w-sm aspect-square shrink-0 rounded-lg shadow-2xl transition-all duration-500",
                showLyrics ? "w-32 -translate-y-16" : "w-full"
            )}>
            <Image
                src={song.coverArt}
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

      {showLyrics && (
         <div 
          className="absolute inset-0 bg-black/70 backdrop-blur-sm z-20"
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
