import { getCollection } from 'astro:content';
import { SHOW_DRAFTS } from '../config/studio';
import { legacyOrder, series } from '../data/series.ts';
import { groupBySeries, type ArticleSummary, type SeriesGroup } from './articles.ts';

/** Mọi series có bài để hiện, gồm bài mới và ba bài cũ ở /philosophy. */
export async function loadSeriesGroups(): Promise<SeriesGroup[]> {
  const [articles, legacy] = await Promise.all([getCollection('articles'), getCollection('philosophy')]);

  const summaries: ArticleSummary[] = [
    ...articles.map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      url: `/bai-viet/${id}/`,
      date: data.date,
      readTime: data.readTime,
      seriesSlug: id.split('/')[0],
      order: data.order,
      draft: data.draft,
    })),
    ...legacy.map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      url: `/philosophy/${id}/`,
      date: data.date,
      readTime: data.readTime,
      seriesSlug: 'goc-ky-thuat',
      order: legacyOrder.indexOf(id),
      draft: false,
    })),
  ];
  return groupBySeries(series, summaries, { includeDrafts: SHOW_DRAFTS });
}
