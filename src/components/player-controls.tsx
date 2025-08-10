'use client';

import { useMusicPlayer } from '@/context/music-player-provider';
import { Slider } from '@/components/ui/slider';
import { formatTime } from '@/lib/formatters';

export function PlayerControls() {
  const {
    progress,
    duration,
    seek,
    songs,
  } = useMusicPlayer();

  const handleSliderChange = (value: number[]) => {
    seek(value[0]);
  };

  if (songs.length === 0) {
    return null;
  }

  return (
    <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center gap-4">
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
        <div className="h-16"></div>
      </div>
    </div>
  );
}
