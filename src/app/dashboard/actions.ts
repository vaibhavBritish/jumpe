'use server';

import { getJson } from 'serpapi';
import { z } from 'zod';

const SearchParamsSchema = z.object({
  keyword: z.string(),
  location: z.string(),
  businessName: z.string().optional(),
});

type SearchParams = z.infer<typeof SearchParamsSchema>;

export type SearchResult = {
  position: number;
  title: string;
  address: string | null;
};

export async function searchLocalRank(params: SearchParams): Promise<{ data?: SearchResult[], error?: string }> {
  const validation = SearchParamsSchema.safeParse(params);
  if (!validation.success) {
    return { error: 'Invalid input.' };
  }

  if (!process.env.SERPAPI_API_KEY) {
    console.error('SERPAPI_API_KEY is not set.');
    return { error: 'The search service is not configured. Please contact support.' };
  }

  try {
    const response = await getJson({
      api_key: process.env.SERPAPI_API_KEY,
      engine: 'google_local',
      q: validation.data.keyword,
      location: validation.data.location,
      google_domain: 'google.com',
      gl: 'us',
      hl: 'en',
    });

    if (response.error) {
        return { error: response.error };
    }

    if (!response.local_results) {
        return { data: [] };
    }

    const results: SearchResult[] = response.local_results.map((item: any) => ({
      position: item.position,
      title: item.title,
      address: item.address || null,
    }));

    return { data: results };
  } catch (error: any) {
    if (error.message === 'Unexpected end of JSON input') {
        console.warn('SerpApi returned empty response, treating as no results.');
        return { data: [] };
    }
    console.error('SerpApi error:', error);
    return { error: 'Failed to fetch search results.' };
  }
}
