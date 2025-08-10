'use client';

import {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import type { Song } from '@/lib/types';
import { initialSongs } from '@/lib/songs';

interface MusicPlayerContextType {
  songs: Song[];
  currentSong: Song | undefined;
  currentSongIndex: number | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  audioRef: React.RefObject<HTMLAudioElement>;
  carouselApi: any;
  setCarouselApi: (api: any) => void;
  play: (index?: number) => void;
  pause: () => void;
  togglePlay: () => void;
  nextSong: () => void;
  prevSong: () => void;
  seek: (time: number) => void;
  addSong: (song: Omit<Song, 'id'>, audioFile: File) => void;
  setSearchTerm: (term: string) => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(undefined);

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const [songs, setSongs] = useState<Song[]>(initialSongs);
  const [filteredSongs, setFilteredSongs] = useState<Song[]>(initialSongs);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentSongIndex, setCurrentSongIndex] = useState<number | null>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [carouselApi, setCarouselApi] = useState<any>(null);

  const audioRef = useRef<HTMLAudioElement>(null);

  const currentSong = currentSongIndex !== null ? filteredSongs[currentSongIndex] : undefined;

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const newFilteredSongs = songs.filter((song) =>
      song.title.toLowerCase().includes(lowercasedFilter) ||
      song.artist.toLowerCase().includes(lowercasedFilter)
    );
    setFilteredSongs(newFilteredSongs);
    setCurrentSongIndex(newFilteredSongs.length > 0 ? 0 : null);
    if(carouselApi) {
        carouselApi.scrollTo(0);
    }
  }, [searchTerm, songs, carouselApi]);


  const play = useCallback((index?: number) => {
    const targetIndex = index ?? currentSongIndex ?? 0;
    if (targetIndex !== null && audioRef.current) {
        if(currentSongIndex !== targetIndex) {
            setCurrentSongIndex(targetIndex);
        }
        audioRef.current.play().then(() => {
             setIsPlaying(true);
        }).catch(e => console.error("Playback failed", e));
    }
  }, [currentSongIndex]);

  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  const changeSong = useCallback((newIndex: number) => {
    if (newIndex >= 0 && newIndex < filteredSongs.length) {
      setCurrentSongIndex(newIndex);
      if (carouselApi) {
        carouselApi.scrollTo(newIndex);
      }
    }
  }, [filteredSongs.length, carouselApi]);

  const nextSong = useCallback(() => {
    if(currentSongIndex === null) return;
    const newIndex = (currentSongIndex + 1) % filteredSongs.length;
    changeSong(newIndex);
  }, [currentSongIndex, filteredSongs.length, changeSong]);

  const prevSong = useCallback(() => {
    if(currentSongIndex === null) return;
    const newIndex = (currentSongIndex - 1 + filteredSongs.length) % filteredSongs.length;
    changeSong(newIndex);
  }, [currentSongIndex, filteredSongs.length, changeSong]);

  const seek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  }, []);
  
  const addSong = useCallback((song: Omit<Song, 'id'>, audioFile: File) => {
    const audioSrc = URL.createObjectURL(audioFile);
    const newSong: Song = {
      ...song,
      id: new Date().getTime().toString(),
      audioSrc,
    };
    setSongs(prev => [...prev, newSong]);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setProgress(audio.currentTime);
    const handleDurationChange = () => setDuration(audio.duration);
    const handleEnded = () => nextSong();
    
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [nextSong]);

  useEffect(() => {
    if (currentSong && audioRef.current) {
        audioRef.current.src = currentSong.audioSrc;
        if(isPlaying) {
            audioRef.current.play().catch(e => console.error("Autoplay failed", e));
        }
    }
  }, [currentSong, isPlaying]);
  
  useEffect(() => {
    if (!carouselApi) return;
    const onSelect = () => {
        const newIndex = carouselApi.selectedScrollSnap();
        if(currentSongIndex !== newIndex){
            setCurrentSongIndex(newIndex);
        }
    };
    carouselApi.on('select', onSelect);
    return () => carouselApi.off('select', onSelect);
  }, [carouselApi, currentSongIndex]);

  return (
    <MusicPlayerContext.Provider
      value={{
        songs: filteredSongs,
        currentSong,
        currentSongIndex,
        isPlaying,
        progress,
        duration,
        audioRef,
        carouselApi,
        setCarouselApi,
        play,
        pause,
        togglePlay,
        nextSong,
        prevSong,
        seek,
        addSong,
        setSearchTerm,
      }}
    >
      {children}
      <audio ref={audioRef} />
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (context === undefined) {
    throw new Error('useMusicPlayer must be used within a MusicPlayerProvider');
  }
  return context;
}
