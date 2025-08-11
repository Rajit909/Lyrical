import type { ObjectId } from 'mongodb';

export type TimedLyric = {
  time: number;
  text: string;
};

export type Song = {
  id: string;
  title: string;
  artist: string;
  audioSrc: string;
  coverArt: string;
  lyrics: string;
  timedLyrics?: string;
};

export type SongWithId = {
    _id: ObjectId;
    title: string;
    artist: string;
    coverArt: string;
    lyrics: string;
    timedLyrics?: string;
    audioFileId: ObjectId;
}
