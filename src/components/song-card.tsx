'use client';

import Image from 'next/image';
import type { Song } from '@/lib/types';
import { Button } from './ui/button';
import { ListMusic, Pause, Play } from 'lucide-react';
import { useMusicPlayer } from '@/context/music-player-provider';

interface SongCardProps {
  song: Song;
  onLyricsOpen: () => void;
}

export function SongCard({ song, onLyricsOpen }: SongCardProps) {
  const { togglePlay, isPlaying, currentSong, songs } = useMusicPlayer();
  const isCurrentSong = currentSong?.id === song.id;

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
      {isCurrentSong && (
        <div className="absolute inset-0 flex items-center justify-center">
          {isPlaying ? (
            <Pause className="h-24 w-24 text-white/50" />
          ) : (
            <Play className="h-24 w-24 text-white/50 fill-white/50" />
          )}
        </div>
      )}
      <div className="absolute bottom-40 left-4 right-4 text-white md:left-8">
        <h2 className="text-3xl font-bold md:text-5xl font-headline">
          {song.title}
        </h2>
        <p className="text-lg text-muted-foreground md:text-2xl">
          {song.artist}
        </p>
      </div>
       <Button
        variant="ghost"
        size="icon"
        onClick={(e) => {
          e.stopPropagation();
          onLyricsOpen();
        }}
        className="absolute bottom-28 right-4 text-muted-foreground hover:text-white"
      >
        <ListMusic />
        <span className="sr-only">View Lyrics</span>
      </Button>
    </div>
  );
}
