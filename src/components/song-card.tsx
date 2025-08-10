import Image from 'next/image';
import type { Song } from '@/lib/types';
import { cn } from '@/lib/utils';

interface SongCardProps {
  song: Song;
}

export function SongCard({ song }: SongCardProps) {
  return (
    <div className="relative h-full w-full">
      <Image
        src={song.coverArt}
        alt={`${song.title} cover art`}
        fill
        className="object-cover"
        data-ai-hint="album cover"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
      <div className="absolute bottom-28 left-4 right-4 text-white md:left-8">
        <h2 className="text-3xl font-bold md:text-5xl font-headline">{song.title}</h2>
        <p className="text-lg text-muted-foreground md:text-2xl">{song.artist}</p>
      </div>
    </div>
  );
}
