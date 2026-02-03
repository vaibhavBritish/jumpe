'use server';

import { getJson } from 'serpapi';
import { z } from 'zod';

const HeatmapParamsSchema = z.object({
  keyword: z.string().min(1),
  location: z.string().min(1),
  businessName: z.string().min(1, 'Business Name is required for heatmap searches.'),
  gridSize: z.coerce.number().min(3).max(11),
  radius: z.coerce.number().min(1),
});

export type HeatmapPoint = {
  lat: number;
  lon: number;
  rank: number | 'NA';
};

export type HeatmapResult = {
    center: { lat: number; lon: number; };
    points: HeatmapPoint[];
}

// Helper to find the rank of a business in a list of results
function findBusinessRank(results: any[], businessName: string): number | 'NA' {
    if (!businessName) return 'NA';
    const business = results.find((item: any) => 
        item.title && item.title.toLowerCase().includes(businessName.toLowerCase())
    );
    return business ? business.position : 'NA';
}

// Helper to get lat/lon from a location string
async function getCoordinates(location: string): Promise<{ lat: number, lon: number } | null> {
    try {
        const response = await getJson({
            api_key: process.env.SERPAPI_API_KEY,
            engine: 'google',
            q: `coordinates for ${location}`,
        });
        if (response.gps_coordinates) {
            return {
                lat: response.gps_coordinates.latitude,
                lon: response.gps_coordinates.longitude,
            };
        }
        return null;
    } catch (error: any) {
        if (error.message === 'Unexpected end of JSON input') {
            console.warn(`Could not get coordinates for ${location} due to empty API response.`);
            return null;
        }
        console.error('Failed to get coordinates:', error);
        return null;
    }
}

// Helper to generate grid points
function generateGridPoints(center: { lat: number, lon: number }, gridSize: number, radiusKm: number): { lat: number, lon: number }[] {
    const points = [];
    const distance = (radiusKm * 2) / (gridSize - 1);
    const latOffset = distance / 111.32;

    for (let i = 0; i < gridSize; i++) {
        const lonOffset = distance / (111.32 * Math.cos(center.lat * (Math.PI / 180)));
        for (let j = 0; j < gridSize; j++) {
            const newLat = center.lat - (latOffset * (i - Math.floor(gridSize / 2)));
            const newLon = center.lon + (lonOffset * (j - Math.floor(gridSize / 2)));
            points.push({ lat: newLat, lon: newLon });
        }
    }
    return points;
}

async function getRankAtPoint(point: { lat: number, lon: number }, keyword: string, businessName: string): Promise<HeatmapPoint> {
    try {
        const response = await getJson({
            api_key: process.env.SERPAPI_API_KEY,
            engine: 'google_local',
            q: keyword,
            ll: `@${point.lat},${point.lon},15z`, // Use lat/lon for search
            google_domain: 'google.com',
            gl: 'us',
            hl: 'en',
        });

        if (response.error) {
            console.warn(`SerpApi error at ${point.lat},${point.lon}:`, response.error);
            return { ...point, rank: 'NA' };
        }

        const rank = findBusinessRank(response.local_results || [], businessName);
        return { ...point, rank };

    } catch (error: any) {
        if (error.message === 'Unexpected end of JSON input') {
            console.warn(`SerpApi returned empty response at ${point.lat},${point.lon}.`);
            return { ...point, rank: 'NA' };
        }
        console.warn(`Failed to fetch rank at ${point.lat},${point.lon}:`, error);
        return { ...point, rank: 'NA' };
    }
}


export async function runHeatmapSearch(params: unknown): Promise<{ data?: HeatmapResult, error?: string }> {
  const validation = HeatmapParamsSchema.safeParse(params);
  if (!validation.success) {
    return { error: validation.error.issues.map(issue => issue.message).join(' ') };
  }
  
  const { keyword, location, businessName, gridSize, radius } = validation.data;

  if (!process.env.SERPAPI_API_KEY) {
    return { error: 'The search service is not configured. Please contact support.' };
  }

  const center = await getCoordinates(location);
  if (!center) {
    return { error: `Could not find coordinates for "${location}". Please try a different location.`};
  }
  
  const gridPoints = generateGridPoints(center, gridSize, radius);

  try {
    const searchPromises = gridPoints.map(point => getRankAtPoint(point, keyword, businessName));
    const points = await Promise.all(searchPromises);
    return { data: { center, points } };
  } catch (error: any) {
    console.error('Heatmap search failed:', error);
    return { error: 'An unexpected error occurred during the heatmap search.' };
  }
}
