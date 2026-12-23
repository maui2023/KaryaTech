import logoWithGuideUrl from '../assets/logo-with-guide.jpg';
import logoWithTextUrl from '../assets/logo-with-text.jpg';
import logoIconUrl from '../assets/logo.png';
import storyEnJson from '../data/story-en.json';
import storyMyJson from '../data/story-my.json';
import { type RsvpLanguage, type StoryItem } from '../models/RecordModel';

const ASSET_MAP: Record<string, string> = {
  'assets/img/logo-with-text.jpg': logoWithTextUrl,
  'assets/img/logo-with-guide.jpg': logoWithGuideUrl,
  'assets/img/logo.png': logoIconUrl,
};

/**
 * Service providing KaryaTech Stories & Case Studies synced from karyatechmy.github.io.
 */
export class StoryService {
  public getStories(lang: RsvpLanguage = 'my'): StoryItem[] {
    const raw = (lang === 'en' ? storyEnJson : storyMyJson) as StoryItem[];
    return raw.map((item) => ({
      ...item,
      gambar: ASSET_MAP[item.gambar] ?? logoWithTextUrl,
    }));
  }

  public searchStories(query: string, lang: RsvpLanguage = 'my'): StoryItem[] {
    const items = this.getStories(lang);
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((s) =>
      [s.tajuk, s.kategori, s.penulis, s.ringkasan]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }
}
