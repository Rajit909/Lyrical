'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { useMusicPlayer } from '@/context/music-player-provider';
import { SongCard } from './song-card';
import { Music2 } from 'lucide-react';

interface VerticalCarouselProps {
    onLyricsOpen: () => void;
}

export function VerticalCarousel({ onLyricsOpen }: VerticalCarouselProps) {
  const { songs, setCarouselApi } = useMusicPlayer();
  const [emblaRef] = useEmblaCarousel({ axis: 'y', skipSnaps: true }, [], (emblaApi) => {
    setCarouselApi(emblaApi);
  });

  return (
    <div className="h-full w-full overflow-hidden" ref={emblaRef}>
      <div className="flex h-full flex-col">
        {songs.length > 0 ? (
          songs.map((song) => (
            <div className="relative min-h-0 shrink-0 basis-full" key={song.id}>
              <SongCard song={song} onLyricsOpen={onLyricsOpen} />
            </div>
          ))
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
             <Music2 className="h-12 w-12 mb-4" />
             <h2 className="text-2xl font-bold">No Songs Found</h2>
             <p>Try clearing your search or adding a new song.</p>
          </div>
        )}
      </div>
    </div>
  );
}
