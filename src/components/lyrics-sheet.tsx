'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useMusicPlayer } from '@/context/music-player-provider';

interface LyricsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LyricsSheet({ open, onOpenChange }: LyricsSheetProps) {
  const { currentSong } = useMusicPlayer();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col bg-background/90 backdrop-blur-sm">
        <SheetHeader>
          <SheetTitle className="text-2xl font-bold font-headline">
            {currentSong?.title || 'Lyrics'}
          </SheetTitle>
          <SheetDescription>{currentSong?.artist}</SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-1">
          <p className="whitespace-pre-wrap text-lg leading-relaxed text-foreground/80">
            {currentSong?.lyrics || 'No lyrics available for this song.'}
          </p>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
