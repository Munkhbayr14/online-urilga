/**
 * The tracks a host can choose from. The demo ones are royalty-free
 * placeholders: before going live, put licensed MP3s in /public/audio and list
 * them here, e.g. { id: "waltz", title: "Вальс", url: "/audio/waltz.mp3" }.
 * Published invitations store the id, so never reuse one for another song.
 */
export interface MusicTrack {
  id: string;
  title: string;
  url: string;
}

/** The host's choice of a silent invitation. */
export const NO_MUSIC = "none";

const demo = (n: number): MusicTrack => ({
  id: `demo-${n}`,
  title: `Жишээ аялгуу №${n}`,
  url: `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${n}.mp3`,
});

export const musicTracks: readonly MusicTrack[] = Array.from({ length: 12 }, (_, i) => demo(i + 1));

export const getTrack = (id: string) => musicTracks.find((track) => track.id === id);

/** The music fields of a design that ships with this track. */
export function designTrack(id: string) {
  const track = getTrack(id);
  if (!track) throw new Error(`Unknown music track: ${id}`);
  return { mp3Url: track.url, musicTitle: track.title };
}
