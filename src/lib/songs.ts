import type { Song } from './types';

export const initialSongs: Song[] = [
  {
    id: '1',
    title: 'Cosmic Dream',
    artist: 'Starlight Echoes',
    audioSrc: '/music/cosmic-dream.mp3',
    coverArt: 'https://placehold.co/800x800.png',
    lyrics: `(Verse 1)
In a realm of stardust, where galaxies bloom
We're chasing comets, dispelling all gloom
Neon rivers flow, through skies of purple haze
Lost in this cosmic dream, for endless nights and days

(Chorus)
Oh, cosmic dream, a vibrant, sweet escape
Painting our universe, in a brand new shape
With every beat, our souls begin to fly
Higher and higher, in the electric sky`,
  },
  {
    id: '2',
    title: 'Neon Pulse',
    artist: 'Synthwave Rider',
    audioSrc: '/music/neon-pulse.mp3',
    coverArt: 'https://placehold.co/800x800.png',
    lyrics: `(Verse 1)
City of chrome, under a digital moon
My heart beats in rhythm, to a synth-heavy tune
Streetlights are bleeding, in shades of blue and pink
On the edge of tomorrow, we stand on the brink

(Chorus)
Feel the neon pulse, running through my veins
Washing away the sorrows, like acid rains
In this cybernetic city, we're alive and we're bold
A story of the future, waiting to be told`,
  },
  {
    id: '3',
    title: 'Midnight Drive',
    artist: 'GrooveBot',
    audioSrc: '/music/midnight-drive.mp3',
    coverArt: 'https://placehold.co/800x800.png',
    lyrics: `(Verse 1)
Headlights cutting through the sleeping town
Got the window down, not a soul around
Just the rhythm of the engine, and the cool night air
On this midnight drive, without a single care

(Chorus)
Midnight drive, leaving it all behind
Freedom on the highway, a peaceful state of mind
The stars are my companions, the road is my guide
Nowhere to be, just enjoying the ride`,
  },
];
