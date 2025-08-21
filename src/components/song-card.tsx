
'use client';

import Image from 'next/image';
import type { Song } from '@/lib/types';
import { useMusicPlayer } from '@/context/music-player-provider';
import { ScrollArea } from './ui/scroll-area';
import { useEffect, useRef, useCallback, useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { Pencil, Heart } from 'lucide-react';
import { EditSongSheet } from './edit-song-sheet';

interface SongCardProps {
  song: Song;
}

export function SongCard({ song }: SongCardProps) {
  const {
    currentSong,
    timedLyrics,
    currentLyricIndex,
    isSeeking,
    setIsSeeking,
    seek,
    toggleFavorite,
    progress,
    duration,
    isPlaying,
    play,
    pause
  } = useMusicPlayer();
  const isCurrentSong = currentSong?.id === song.id;

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const activeLyricRef = useRef<HTMLParagraphElement>(null);
  const [showHeart, setShowHeart] = useState(false);
  const lastTap = useRef(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const longPressTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const longPressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const wasPlayingRef = useRef(false);

  const lyricsToShow = isCurrentSong ? timedLyrics : [];
  const showLyrics = isCurrentSong && lyricsToShow.length > 0;

  const [lyricsVisible, setLyricsVisible] = useState(false);

  const toggleLyrics = () => {
    setLyricsVisible(prev => !prev);
  }

  useEffect(() => {
    // Auto-scroll to the active lyric
    if (showLyrics && activeLyricRef.current && !isSeeking) {
      activeLyricRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentLyricIndex, showLyrics, isSeeking]);

  const handleManualSeek = useCallback(() => {
    if (!scrollAreaRef.current || !showLyrics) return;

    const viewport = scrollAreaRef.current;
    const lyricElements = viewport.querySelectorAll('[data-lyric-time]') as NodeListOf<HTMLParagraphElement>;
    if (lyricElements.length === 0) return;

    // Find the lyric closest to the center of the viewport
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
        seek(closestLyric.time);
    }
  }, [showLyrics, seek]);


  const handleLyricsScroll = useCallback(() => {
    // When user starts scrolling, set isSeeking to true
    setIsSeeking(true);
    
    // If there's an existing timeout, clear it
    if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
    }

    // Set a new timeout. If the user doesn't scroll for 500ms,
    // we assume they've stopped and we can perform the seek.
    scrollTimeoutRef.current = setTimeout(() => {
        handleManualSeek();
        // After seeking, allow auto-scroll to resume after a delay
        setTimeout(() => setIsSeeking(false), 2000);
    }, 500); // User has to stop scrolling for 500ms
  }, [setIsSeeking, handleManualSeek]);
  
  const handlePressEnd = () => {
    if (longPressTimeoutRef.current) {
      clearTimeout(longPressTimeoutRef.current);
      longPressTimeoutRef.current = null;
    }
    if (longPressIntervalRef.current) {
      clearInterval(longPressIntervalRef.current);
      longPressIntervalRef.current = null;
      if (wasPlayingRef.current) {
        play();
      }
    }
  };

  const handlePressStart = (event: React.MouseEvent | React.TouchEvent) => {
    // Prevent context menu on long press and text selection
    event.preventDefault();

    handlePressEnd(); // Clear any existing timers

    longPressTimeoutRef.current = setTimeout(() => {
      if (!isCurrentSong) return;
      wasPlayingRef.current = isPlaying;
      if(isPlaying) pause();
      longPressIntervalRef.current = setInterval(() => {
        const newProgress = Math.min(progress + 1, duration);
        seek(newProgress);
        if (newProgress >= duration) {
            handlePressEnd();
        }
      }, 100);
    }, 500); // 500ms for long press
  };


  const handleTap = () => {
    const now = new Date().getTime();
    const DOUBLE_TAP_DELAY = 300;
    
    if (longPressIntervalRef.current) {
        return;
    }

    if (now - lastTap.current < DOUBLE_TAP_DELAY) {
      handleDoubleTap();
    } else {
       if (isCurrentSong) {
          togglePlay();
        } else {
          play(song.id);
        }
    }
    lastTap.current = now;
  };

  const handleDoubleTap = () => {
    if(!isCurrentSong) return;
    toggleFavorite(song.id);
    if (!song.isFavorite) {
      setShowHeart(true);
      setTimeout(() => setShowHeart(false), 1000);
    }
  };


  return (
    <div 
        className="relative h-full w-full select-none" 
        onClick={handleTap}
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressEnd}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        onContextMenu={(e) => e.preventDefault()}
    >
        <div className="absolute inset-0 z-0">
         <Image
            src={song.coverArt || 'https://placehold.co/800x800.png'}
            alt={`${song.title} cover art`}
            fill
            className="object-cover"
            data-ai-hint="album cover"
            priority
          />
          <div className={cn(
              "absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent transition-opacity duration-500",
              lyricsVisible ? "opacity-0" : "opacity-100"
          )}></div>
      </div>
      
      <div className="relative z-10 flex h-full flex-col items-center justify-between p-4 pt-24 pb-48 text-white">
        <EditSongSheet song={song}>
          <Button 
              variant="ghost" 
              size="icon" 
              className="absolute top-24 left-4 z-30 text-white/70 hover:text-white"
              onClick={(e) => e.stopPropagation()}
          >
              <Pencil className="h-5 w-5" />
          </Button>
        </EditSongSheet>

        <button 
          onClick={(e) => {
            e.stopPropagation();
            handleDoubleTap();
          }} 
          className="absolute top-24 right-4 z-30 p-2"
        >
          {song.isFavorite && (
            <Heart className="h-8 w-8 text-red-500/80" fill="currentColor" />
          )}
           {showHeart && !song.isFavorite && (
              <Heart className="h-8 w-8 text-red-500/80 animate-in fade-in-0 zoom-in-75" fill="currentColor" />
            )}
        </button>

        {/* This div is to push the lyrics button to the bottom */}
        <div></div> 
        
        {song.lyrics && (
           <Button
            variant="ghost"
            className="z-10 text-white/80 hover:text-white"
            onClick={(e) => {
              e.stopPropagation();
              toggleLyrics();
            }}
          >
            {lyricsVisible ? 'Hide Lyrics' : 'Show Lyrics'}
          </Button>
        )}
      </div>

      {lyricsVisible && isCurrentSong && (
         <div 
          className="absolute inset-0 bg-black/70 backdrop-blur-sm z-20"
          onClick={(e) => {
            e.stopPropagation();
            handleTap();
          }}
        >
          <ScrollArea 
            className="h-full w-full" 
            onScroll={handleLyricsScroll}
            ref={scrollAreaRef}
          >
              <div className="container mx-auto flex min-h-[calc(100%+1px)] flex-col justify-start pt-[40vh] pb-48">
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
