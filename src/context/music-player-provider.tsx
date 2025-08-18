'use client';

import {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  type ReactNode,
  useMemo,
} from 'react';
import type { Song, TimedLyric } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { parseLRC } from '@/lib/utils';

type AddSongData = {
    title: string;
    artist: string;
    audioFile: FileList;
    lyrics?: string;
    timedLyrics?: string;
    coverArt?: string;
};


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
  addSong: (songData: AddSongData) => Promise<void>;
  setSearchTerm: (term: string) => void;
  timedLyrics: TimedLyric[];
  currentLyricIndex: number;
  isSeeking: boolean;
  setIsSeeking: (isSeeking: boolean) => void;
  isPracticeMode: boolean;
  togglePracticeMode: () => void;
  isRecording: boolean;
  toggleRecording: () => void;
  recordedAudioUrl: string | null;
  playRecording: () => void;
  isPlayingRecording: boolean;
  isPlaingOriginal: boolean;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(undefined);

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const [songs, setSongs] = useState<Song[]>([]);
  const [filteredSongs, setFilteredSongs] = useState<Song[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentSongIndex, setCurrentSongIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [carouselApi, setCarouselApi] = useState<any>(null);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(-1);
  const [isSeeking, setIsSeeking] = useState(false);
  const { toast } = useToast();

  const [isPracticeMode, setIsPracticeMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const recordedChunks = useRef<Blob[]>([]);
  const [isPlayingRecording, setIsPlayingRecording] = useState(false);
  const recordingAudioRef = useRef<HTMLAudioElement>(null);


  const audioRef = useRef<HTMLAudioElement>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourcesRef = useRef<MediaElementAudioSourceNode[]>([]);
  const micStreamRef = useRef<MediaStream | null>(null);


  const currentSong = currentSongIndex !== null ? filteredSongs[currentSongIndex] : undefined;
  
  const timedLyrics = useMemo(() => {
    if (currentSong?.timedLyrics) {
      return parseLRC(currentSong.timedLyrics);
    }
    return [];
  }, [currentSong]);

  const fetchSongs = useCallback(async () => {
    try {
      const response = await fetch('/api/songs');
      if (!response.ok) {
        throw new Error('Failed to fetch songs');
      }
      const data: Song[] = await response.json();
      setSongs(data);
      if (data.length > 0) {
        setCurrentSongIndex(0);
      } else {
        setCurrentSongIndex(null);
      }
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error Loading Songs',
        description: 'Could not load songs from the library.',
        variant: 'destructive',
      })
    }
  }, [toast]);

  useEffect(() => {
    fetchSongs();
  }, [fetchSongs]);

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const newFilteredSongs = songs.filter((song) =>
      song.title.toLowerCase().includes(lowercasedFilter) ||
      song.artist.toLowerCase().includes(lowercasedFilter)
    );
    setFilteredSongs(newFilteredSongs);
    
    // Reset index and scroll to top if list becomes empty or first item changes
    if (newFilteredSongs.length === 0) {
      setCurrentSongIndex(null);
    } else if (currentSongIndex === null || !newFilteredSongs.find(s => s.id === (filteredSongs[currentSongIndex]?.id))) {
      setCurrentSongIndex(0);
       if (carouselApi) {
          carouselApi.scrollTo(0, true);
       }
    }

  }, [searchTerm, songs, carouselApi, currentSongIndex, filteredSongs]);


  const play = useCallback((index?: number) => {
    const targetIndex = index ?? currentSongIndex ?? 0;
    if (targetIndex !== null && filteredSongs.length > 0 && audioRef.current) {
        if(currentSongIndex !== targetIndex) {
            setCurrentSongIndex(targetIndex);
        }
        audioRef.current.play().then(() => {
             setIsPlaying(true);
        }).catch(e => console.error("Playback failed", e));
    }
  }, [currentSongIndex, filteredSongs.length]);

  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (filteredSongs.length === 0) return;
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause, filteredSongs.length]);

  const seek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  }, []);
  
  const addSong = useCallback(async (data: AddSongData) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('artist', data.artist);
    formData.append('audioFile', data.audioFile[0]);
    formData.append('lyrics', data.lyrics || '');
    formData.append('timedLyrics', data.timedLyrics || '');
    formData.append('coverArt', data.coverArt || 'https://placehold.co/800x800.png');
    
    const response = await fetch('/api/songs', {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        throw new Error('Failed to add song');
    }
    
    const newSong = await response.json();
    setSongs(prev => [newSong, ...prev]);
  }, []);

  const startRecording = useCallback(async () => {
    try {
        // 1. Get Microphone Stream
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = micStream;

        // 2. Setup Web Audio API
        const context = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = context;

        // 3. Create audio sources
        const micSource = context.createMediaStreamSource(micStream);
        
        // Ensure the audio element is ready and create a source from it
        if (!audioRef.current) throw new Error("Audio element not available");
        // We need to connect the source on play, so we store it
        if(audioSourcesRef.current.length === 0) {
          const trackSource = context.createMediaElementSource(audioRef.current);
          audioSourcesRef.current.push(trackSource);
        }
        const songSource = audioSourcesRef.current[0];

        // 4. Create a destination for the mixed stream
        const mixedStreamDestination = context.createMediaStreamDestination();

        // 5. Connect sources to the destination
        micSource.connect(mixedStreamDestination);
        songSource.connect(mixedStreamDestination);

        // 6. Connect the song to the main output so we can hear it
        songSource.connect(context.destination);

        // 7. Start the recorder with the mixed stream
        const recorder = new MediaRecorder(mixedStreamDestination.stream);
        setMediaRecorder(recorder);
        recordedChunks.current = [];
        
        recorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunks.current.push(event.data);
            }
        };

        recorder.onstop = () => {
            const blob = new Blob(recordedChunks.current, { type: 'audio/webm' });
            const url = URL.createObjectURL(blob);
            setRecordedAudioUrl(url);
            
            // Cleanup
            micStream.getTracks().forEach(track => track.stop());
            if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
              audioContextRef.current.close();
            }
        };

        recorder.start();
        setIsRecording(true);
        if (currentSong) {
            play();
        }
    } catch (err) {
        console.error("Failed to start recording:", err);
        toast({
            title: "Recording Error",
            description: "Could not access microphone or mix audio.",
            variant: "destructive",
        });
        setIsPracticeMode(false);
    }
  }, [currentSong, play, toast]);

  const stopRecording = useCallback(() => {
      if (mediaRecorder && isRecording) {
          mediaRecorder.stop();
          setIsRecording(false);
          pause();
          micStreamRef.current?.getTracks().forEach(track => track.stop());
          if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close();
          }
      }
  }, [mediaRecorder, isRecording, pause]);

  const toggleRecording = useCallback(() => {
      if (isRecording) {
          stopRecording();
      } else {
          startRecording();
      }
  }, [isRecording, startRecording, stopRecording]);

  const togglePracticeMode = () => {
    if (isPracticeMode) {
      if(isRecording) stopRecording();
      setRecordedAudioUrl(null);
    }
    setIsPracticeMode(prev => !prev);
  };
  
  const playRecording = () => {
    if (recordedAudioUrl && recordingAudioRef.current) {
        if(isPlayingRecording) {
            recordingAudioRef.current.pause();
            setIsPlayingRecording(false);
        } else {
            pause();
            recordingAudioRef.current.src = recordedAudioUrl;
            recordingAudioRef.current.play();
            setIsPlayingRecording(true);
        }
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    // Required for MediaElementAudioSourceNode
    audio.crossOrigin = "anonymous";

    const handleTimeUpdate = () => {
      const currentTime = audio.currentTime;
      setProgress(currentTime);

      let newLyricIndex = -1;
      for (let i = timedLyrics.length - 1; i >= 0; i--) {
        if (currentTime >= timedLyrics[i].time) {
          newLyricIndex = i;
          break;
        }
      }

      if (newLyricIndex !== currentLyricIndex) {
        setCurrentLyricIndex(newLyricIndex);
      }
    };

    const handleDurationChange = () => setDuration(audio.duration);
    const handleSongEnd = () => {
      if (carouselApi) {
          if (carouselApi.canScrollNext()) {
            carouselApi.scrollNext();
          } else {
            // Optional: loop to the first song or just stop
            setIsPlaying(false);
          }
      }
    };
    
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleSongEnd);
    audio.addEventListener('play', () => { if(isPlayingRecording) setIsPlayingRecording(false); });

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleSongEnd);
    };
  }, [carouselApi, timedLyrics, currentLyricIndex, isPlayingRecording]);
  
  useEffect(() => {
    const recordingAudio = recordingAudioRef.current;
    if (!recordingAudio) return;

    const handleRecordingEnd = () => {
      setIsPlayingRecording(false);
    };
    recordingAudio.addEventListener('ended', handleRecordingEnd);
    return () => {
      recordingAudio.removeEventListener('ended', handleRecordingEnd);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
  
    const wasPlaying = isPlayingRef.current;
  
    if (currentSong) {
      // Set the new source. The browser will start loading it.
      if (audio.src !== currentSong.audioSrc) {
        audio.src = currentSong.audioSrc;
        audio.load(); // This is important
      }
      
      setCurrentLyricIndex(-1);
  
      const playAudio = () => {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(e => {
            console.error("Autoplay was prevented:", e);
            setIsPlaying(false);
          });
        }
      };
  
      if (wasPlaying) {
        // If the intention is to play, wait until the browser says it's ready.
        const canPlayHandler = () => playAudio();
        audio.addEventListener('canplaythrough', canPlayHandler, { once: true });
  
        // Fallback in case 'canplaythrough' doesn't fire (e.g., already loaded)
        if(audio.readyState >= 3) {
            playAudio();
            audio.removeEventListener('canplaythrough', canPlayHandler);
        }
  
        return () => {
          audio.removeEventListener('canplaythrough', canPlayHandler);
        };
      }
    } else {
      audio.src = '';
      setIsPlaying(false);
      setProgress(0);
      setDuration(0);
      setCurrentLyricIndex(-1);
    }
  }, [currentSong]);
  
  
  useEffect(() => {
    if (!carouselApi) return;
  
    const onSelect = () => {
      const newIndex = carouselApi.selectedScrollSnap();
      if (currentSongIndex !== newIndex) {
        if (filteredSongs.length > 0) {
          setCurrentSongIndex(newIndex);
          setIsPlaying(true); // Auto-play the new song
        }
      }
    };
  
    carouselApi.on('select', onSelect);
  
    return () => {
      if (carouselApi.off) { // Check if 'off' method exists
        carouselApi.off('select', onSelect);
      }
    };
  }, [carouselApi, currentSongIndex, filteredSongs.length]);

  const value = {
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
    timedLyrics,
    currentLyricIndex,
    isSeeking,
    setIsSeeking,
    isPracticeMode,
    togglePracticeMode,
    isRecording,
    toggleRecording,
    recordedAudioUrl,
    playRecording,
    isPlayingRecording,
    isPlaingOriginal: isPlaying && !isRecording,
  };

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
      <audio ref={audioRef} />
      <audio ref={recordingAudioRef} />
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
