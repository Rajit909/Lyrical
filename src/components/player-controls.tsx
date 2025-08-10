'use client';

import { useMusicPlayer } from '@/context/music-player-provider';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { formatTime } from '@/lib/formatters';

export function PlayerControls() {
  const {
    isPlaying,
    togglePlay,
    progress,
    duration,
    seek,
    carouselApi,
    songs,
  } = useMusicPlayer();

  const handleSliderChange = (value: number[]) => {
    seek(value[0]);
  };

  const prevSong = () => carouselApi?.scrollPrev();
  const nextSong = () => carouselApi?.scrollNext();

  const canGoPrev = carouselApi?.canScrollPrev();
  const canGoNext = carouselApi?.canScrollNext();

  if (songs.length === 0) {
    return null;
  }

  return (
    <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
      <div className="mx-auto max-w-4xl">
        <div className="mb-2 flex items-center gap-4">
          <span className="w-12 text-xs text-muted-foreground">{formatTime(progress)}</span>
          <Slider
            value={[progress]}
            max={duration || 100}
            step={1}
            onValueChange={handleSliderChange}
            className="w-full"
            aria-label="Song progress"
          />
          <span className="w-12 text-xs text-muted-foreground">{formatTime(duration)}</span>
        </div>
        <div className="flex items-center justify-center gap-4">
          <Button variant="ghost" size="icon" onClick={prevSong} disabled={!canGoPrev} className="text-muted-foreground hover:text-white disabled:opacity-50 disabled:text-muted-foreground/50">
            <SkipBack />
            <span className="sr-only">Previous Song</span>
          </Button>
          <Button
            size="icon"
            onClick={togglePlay}
            className="h-16 w-16 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8 fill-current" />}
            <span className="sr-only">{isPlaying ? 'Pause' : 'Play'}</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={nextSong} disabled={!canGoNext} className="text-muted-foreground hover:text-white disabled:opacity-50 disabled:text-muted-foreground/50">
            <SkipForward />
            <span className="sr-only">Next Song</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
