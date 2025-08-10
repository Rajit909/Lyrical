'use client';

import { useState } from 'react';
import { useMusicPlayer } from '@/context/music-player-provider';
import { VerticalCarousel } from '@/components/vertical-carousel';
import { PlayerControls } from '@/components/player-controls';
import { AddSongSheet } from '@/components/add-song-sheet';
import { LyricsSheet } from '@/components/lyrics-sheet';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons';
import { Plus, Search } from 'lucide-react';

export function Player() {
  const [lyricsOpen, setLyricsOpen] = useState(false);
  const { setSearchTerm } = useMusicPlayer();

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-background font-body text-foreground">
      <header className="absolute top-0 left-0 right-0 z-20 flex h-20 items-center justify-between gap-4 bg-gradient-to-b from-black/80 to-transparent px-4 md:px-8">
        <div className="flex shrink-0 items-center gap-2">
          <Logo className="h-8 w-8 text-primary" />
          <h1 className="hidden text-2xl font-bold font-headline text-white sm:block">
            LyricFlow
          </h1>
        </div>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search songs or artists..."
            className="w-full rounded-full bg-black/30 pl-10 text-white backdrop-blur-sm placeholder:text-muted-foreground/80 focus:border-primary/50 focus:ring-primary/50"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <AddSongSheet>
          <Button className="shrink-0 rounded-full bg-primary hover:bg-primary/90">
            <Plus className="mr-0 h-5 w-5 sm:mr-2" />
            <span className="hidden sm:inline">Add Song</span>
          </Button>
        </AddSongSheet>
      </header>

      <VerticalCarousel />
      
      <PlayerControls onLyricsOpen={() => setLyricsOpen(true)} />

      <LyricsSheet open={lyricsOpen} onOpenChange={setLyricsOpen} />
    </div>
  );
}
