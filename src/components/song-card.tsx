'use client';

import Image from 'next/image';
import type { Song } from '@/lib/types';
import { useMusicPlayer } from '@/context/music-player-provider';
import { ScrollArea } from './ui/scroll-area';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface SongCardProps {
  song: Song;
}

export function SongCard({ song }: SongCardProps) {
  const { togglePlay, isPlaying, currentSong, timedLyrics, currentLyricIndex } = useMusicPlayer();
  const isCurrentSong = currentSong?.id === song.id;
  const lyricLineRef = useRef<HTMLDivElement>(null);

  const lyricsToShow = isCurrentSong ? timedLyrics : [];
  const showLyrics = isCurrentSong && lyricsToShow.length > 0;

  useEffect(() => {
    if (showLyrics && lyricLineRef.current) {
      lyricLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentLyricIndex, showLyrics]);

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
          onWheel={e => e.stopPropagation()}
          onTouchMove={e => e.stopPropagation()}
        >
            <ScrollArea className="h-full w-full">
              <div className="container mx-auto flex flex-col justify-center min-h-full py-24">
                {lyricsToShow.map((lyric, index) => (
                  <p
                    key={index}
                    ref={index === currentLyricIndex ? lyricLineRef : null}
                    className={`text-center text-3xl font-bold transition-all duration-300 py-4 ${
                      index === currentLyricIndex
                        ? 'text-primary scale-105'
                        : 'text-white/60'
                    }`}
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
