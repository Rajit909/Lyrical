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
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;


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
    setSongs(prev => [newSong, ...prev]);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setProgress(audio.currentTime);
    const handleDurationChange = () => setDuration(audio.duration);
    
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
    };
  }, []);

  useEffect(() => {
    if (currentSong && audioRef.current) {
        audioRef.current.src = currentSong.audioSrc;
        if(isPlayingRef.current) {
            audioRef.current.play().catch(e => console.error("Autoplay failed", e));
        }
    }
  }, [currentSong]);
  
  useEffect(() => {
    if (!carouselApi) return;
    const onSelect = () => {
        const newIndex = carouselApi.selectedScrollSnap();
        if(currentSongIndex !== newIndex){
            setCurrentSongIndex(newIndex);
            setIsPlaying(true); 
        }
    };
    carouselApi.on('select', onSelect);
    
    // Autoplay first song
    if(filteredSongs.length > 0){
        setIsPlaying(true);
    }


    return () => carouselApi.off('select', onSelect);
  }, [carouselApi, currentSongIndex, filteredSongs.length]);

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
