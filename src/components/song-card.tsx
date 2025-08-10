'use client';

import Image from 'next/image';
import type { Song } from '@/lib/types';
import { Pause, Play } from 'lucide-react';
import { useMusicPlayer } from '@/context/music-player-provider';
import { ScrollArea } from './ui/scroll-area';
import { useEffect, useRef } from 'react';

interface SongCardProps {
  song: Song;
}

export function SongCard({ song }: SongCardProps) {
  const { togglePlay, isPlaying, currentSong, timedLyrics, currentLyricIndex } = useMusicPlayer();
  const isCurrentSong = currentSong?.id === song.id;
  const lyricLineRef = useRef<HTMLDivElement>(null);

  const lyricsToShow = isCurrentSong ? timedLyrics : [];

  useEffect(() => {
    if (isCurrentSong && lyricLineRef.current) {
      lyricLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentLyricIndex, isCurrentSong]);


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
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
      
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {isCurrentSong && (
          <div className="bg-black/30 rounded-full p-4">
            {isPlaying ? (
              <Pause className="h-24 w-24 text-white/80" />
            ) : (
              <Play className="h-24 w-24 text-white/80 fill-white/80" />
            )}
          </div>
        )}
      </div>
    
      <div className="absolute bottom-40 left-4 right-4 text-white md:left-8 pointer-events-none">
        <h2 className="text-3xl font-bold md:text-5xl font-headline">
          {song.title}
        </h2>
        <p className="text-lg text-muted-foreground md:text-2xl">
          {song.artist}
        </p>
      </div>

      {isCurrentSong && lyricsToShow.length > 0 && (
         <div 
          className="absolute bottom-28 right-0 left-0 md:left-auto md:right-8 w-full md:w-1/2 lg:w-1/3 h-24 text-white" 
          onClick={e => e.stopPropagation()}
          onWheel={e => e.stopPropagation()}
          onTouchMove={e => e.stopPropagation()}
        >
            <ScrollArea className="h-full w-full">
              <div className="p-4 flex flex-col items-center justify-center">
                {lyricsToShow.map((lyric, index) => (
                  <div
                    key={index}
                    ref={index === currentLyricIndex ? lyricLineRef : null}
                    className={`text-center text-xl font-medium transition-all duration-300 py-2 ${
                      index === currentLyricIndex
                        ? 'text-primary scale-110'
                        : 'text-white/60'
                    }`}
                  >
                    {lyric.text}
                  </div>
                ))}
              </div>
            </ScrollArea>
        </div>
      )}
    </div>
  );
}
