import type { ObjectId } from 'mongodb';

export type Song = {
  id: string;
  title: string;
  artist: string;
  audioSrc: string;
  coverArt: string;
  lyrics: string;
};

export type SongWithId = {
    _id: ObjectId;
    title: string;
    artist: string;
    coverArt: string;
    lyrics: string;
    audioFileId: string;
}
