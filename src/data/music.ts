import type { CategoryId } from "@/types/invitation";

/**
 * The tracks a host can choose from: MP3s in /public/audio, served with the site.
 * To add one, put the file there and list it here.
 * Published invitations store the id, so never reuse one for another song.
 */
export interface MusicTrack {
  id: string;
  title: string;
  url: string;
  /** The kind of celebration it suits; the editor lists these first. */
  categoryId: CategoryId;
}

/** The host's choice of a silent invitation. */
export const NO_MUSIC = "none";

export const musicTracks: readonly MusicTrack[] = [
  { id: "wedding-1", title: "Хуримын ая 1", url: "/audio/wedding-1.mp3", categoryId: "wedding" },
  { id: "wedding-2", title: "Хуримын ая 2", url: "/audio/wedding-2.mp3", categoryId: "wedding" },
  { id: "wedding-3", title: "Хуримын ая 3", url: "/audio/wedding-3.mp3", categoryId: "wedding" },
  { id: "new-year-1", title: "Шинэ жилийн ая 1", url: "/audio/happy_new_year_1.mp3", categoryId: "new-year" },
  { id: "new-year-2", title: "Шинэ жилийн ая 2", url: "/audio/happy_new_year_2.mp3", categoryId: "new-year" },
  { id: "new-year-3", title: "Шинэ жилийн ая 3", url: "/audio/happy_new_year_3.mp3", categoryId: "new-year" },
  { id: "birthday-1", title: "Төрсөн өдрийн дуу", url: "/audio/Happy_Birthday-1.mp3", categoryId: "birthday" },
  { id: "sevleg-duu", title: "Сэвлэг үргээх дуу", url: "/audio/daahi_urgeeh_duu.mp3", categoryId: "haircut" },
  { id: "sevleg-yruul", title: "Сэвлэг үргээх ерөөл", url: "/audio/daahi_urgeeh_yruul.mp3", categoryId: "haircut" },
  { id: "housewarming-1", title: "Байрны найрын ая 1", url: "/audio/bairni_nair_1.mp3", categoryId: "housewarming" },
  { id: "housewarming-2", title: "Байрны найрын ая 2", url: "/audio/bairni_nair_2.mp3", categoryId: "housewarming" },
];

/** Every track, the ones made for this kind of celebration first. */
export const tracksFor = (categoryId: CategoryId) => [
  ...musicTracks.filter((track) => track.categoryId === categoryId),
  ...musicTracks.filter((track) => track.categoryId !== categoryId),
];

export const getTrack = (id: string) => musicTracks.find((track) => track.id === id);

/** The music fields of a design that ships with this track. */
export function designTrack(id: string) {
  const track = getTrack(id);
  if (!track) throw new Error(`Unknown music track: ${id}`);
  return { mp3Url: track.url, musicTitle: track.title };
}
