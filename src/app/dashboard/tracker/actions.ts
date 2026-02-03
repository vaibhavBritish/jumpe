'use server';

import { z } from 'zod';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { getJson } from 'serpapi';
import type { RankHistory as RankHistoryType, TrackedKeyword as PrismaTrackedKeyword } from '@prisma/client';

// Schema for adding a new tracked keyword
const AddTrackedKeywordSchema = z.object({
  keyword: z.string().min(1, 'Keyword is required.'),
  location: z.string().min(1, 'Location is required.'),
  businessName: z.string().min(1, 'Business name is required.'),
});

// Re-exporting Prisma types and adding our custom JSON type
export type RankHistory = RankHistoryType;
export type TrackedKeyword = Omit<PrismaTrackedKeyword, 'rankHistory'> & {
  rankHistory: { date: string; rank: number | 'NA' }[];
};


// Helper to find the rank of a business
async function findBusinessRank(keyword: string, location: string, businessName: string): Promise<number | 'NA'> {
  if (!process.env.SERPAPI_API_KEY) {
    throw new Error('The search service is not configured.');
  }
  try {
    const response = await getJson({
      api_key: process.env.SERPAPI_API_KEY,
      engine: 'google_local',
      q: keyword,
      location: location,
    });

    if (response.error) {
      console.warn(`SerpApi error for ${keyword} in ${location}:`, response.error);
      return 'NA';
    }

    if (!response.local_results) {
        return 'NA';
    }

    const business = response.local_results?.find((item: any) =>
      item.title && item.title.toLowerCase().includes(businessName.toLowerCase())
    );

    return business ? business.position : 'NA';

  } catch (error: any) {
    if (error.message === 'Unexpected end of JSON input') {
        console.warn(`SerpApi returned empty response for ${keyword} in ${location}.`);
        return 'NA';
    }
    console.error(`Failed to fetch rank for ${keyword} in ${location}:`, error);
    return 'NA';
  }
}

// Action to get tracked keywords for the current user
export async function getTrackedKeywords(): Promise<{ data?: TrackedKeyword[], error?: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be signed in to view tracked keywords.' };
  }

  try {
    const keywords = await prisma.trackedKeyword.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    return { data: keywords as TrackedKeyword[] };
  } catch (error: any) {
    console.error('Failed to fetch tracked keywords:', error);
    return { error: 'Could not fetch tracked keywords.' };
  }
}

// Action to add a new keyword to track
export async function addTrackedKeyword(params: unknown): Promise<{ data?: TrackedKeyword, error?: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be signed in to add a keyword.' };
  }

  const validation = AddTrackedKeywordSchema.safeParse(params);
  if (!validation.success) {
    return { error: validation.error.issues.map(i => i.message).join(' ') };
  }
  
  const { keyword, location, businessName } = validation.data;

  try {
    const initialRank = await findBusinessRank(keyword, location, businessName);

    const newTrackedKeyword = await prisma.trackedKeyword.create({
      data: {
        userId: session.user.id,
        keyword,
        location,
        businessName,
        currentRank: String(initialRank),
        rankHistory: [{ date: new Date().toISOString(), rank: initialRank }],
      }
    });

    return { data: newTrackedKeyword as TrackedKeyword };

  } catch (error: any) {
    if (error.code === 'P2002') { // Prisma's unique constraint violation
        return { error: 'You are already tracking this keyword for this business and location.' };
    }
    console.error('Failed to add tracked keyword:', error);
    return { error: 'Could not add keyword to track.' };
  }
}

// Action to delete a tracked keyword
export async function deleteTrackedKeyword(id: string): Promise<{ success?: boolean, error?: string }> {
    const session = await auth();
    if (!session?.user?.id) {
        return { error: 'You must be signed in to perform this action.' };
    }
    
    try {
        const result = await prisma.trackedKeyword.deleteMany({
            where: {
                id: id,
                userId: session.user.id, // Ensure user can only delete their own
            },
        });

        if (result.count === 0) {
            return { error: 'Keyword not found or you do not have permission to delete it.' };
        }

        return { success: true };
    } catch (error) {
        console.error('Failed to delete tracked keyword:', error);
        return { error: 'Could not delete tracked keyword.' };
    }
}
