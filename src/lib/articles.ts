import type { Series } from '../data/series.ts';

export interface ArticleSummary {
  title: string;
  description: string;
  url: string;
  date: string;
  readTime: string;
  seriesSlug: string;
  order: number;
  draft: boolean;
}

export interface SeriesGroup {
  series: Series;
  articles: ArticleSummary[];
}

/** Gom bài theo series, bỏ series không có bài nào để hiện. */
export function groupBySeries(
  all: Series[],
  articles: ArticleSummary[],
  { includeDrafts }: { includeDrafts: boolean },
): SeriesGroup[] {
  for (const { seriesSlug, url } of articles)
    if (!all.some(({ slug }) => slug === seriesSlug))
      throw new Error(`Bài ${url} thuộc series "${seriesSlug}" chưa khai báo trong src/data/series.ts`);

  return all
    .map((series) => ({
      series,
      articles: articles
        .filter((article) => article.seriesSlug === series.slug && (includeDrafts || !article.draft))
        .sort((a, b) => a.order - b.order),
    }))
    .filter((group) => group.articles.length > 0);
}

export function neighbors(
  articles: ArticleSummary[],
  url: string,
): { prev?: ArticleSummary; next?: ArticleSummary } {
  const index = articles.findIndex((article) => article.url === url);
  return { prev: articles[index - 1], next: articles[index + 1] };
}
