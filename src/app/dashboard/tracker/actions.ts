'use server';

import { z } from 'zod';
import { auth } from '@/lib/auth';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { getJson } from 'serpapi';

// Schema for adding a new tracked keyword
const AddTrackedKeywordSchema = z.object({
  keyword: z.string().min(1, 'Keyword is required.'),
  location: z.string().min(1, 'Location is required.'),
  businessName: z.string().min(1, 'Business name is required.'),
});

// Type for the rank history
export type RankHistory = {
  date: Date;
  rank: number | 'NA';
};

// Type for the tracked keyword document
export type TrackedKeyword = {
  _id: ObjectId;
  userId: ObjectId;
  keyword: string;
  location: string;
  businessName: string;
  currentRank: number | 'NA';
  rankHistory: RankHistory[];
  createdAt: Date;
  updatedAt: Date;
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
    const client = await clientPromise;
    const db = client.db();
    const keywords = await db.collection<TrackedKeyword>('tracked_keywords')
      .find({ userId: new ObjectId(session.user.id) })
      .sort({ createdAt: -1 })
      .toArray();

    return { data: keywords };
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
    const client = await clientPromise;
    const db = client.db();

    // Check if the keyword is already tracked
    const existing = await db.collection('tracked_keywords').findOne({
        userId: new ObjectId(session.user.id),
        keyword: { $regex: new RegExp(`^${keyword}$`, 'i') },
        location: { $regex: new RegExp(`^${location}$`, 'i') },
        businessName: { $regex: new RegExp(`^${businessName}$`, 'i') },
    });

    if (existing) {
        return { error: 'You are already tracking this keyword for this business and location.' };
    }

    const initialRank = await findBusinessRank(keyword, location, businessName);

    const newTrackedKeyword = {
      userId: new ObjectId(session.user.id),
      keyword,
      location,
      businessName,
      currentRank: initialRank,
      rankHistory: [{ date: new Date(), rank: initialRank }],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('tracked_keywords').insertOne(newTrackedKeyword as any);

    return { data: { ...newTrackedKeyword, _id: result.insertedId } };

  } catch (error: any) {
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

    if (!ObjectId.isValid(id)) {
        return { error: 'Invalid ID.' };
    }
    
    try {
        const client = await clientPromise;
        const db = client.db();

        const result = await db.collection('tracked_keywords').deleteOne({
            _id: new ObjectId(id),
            userId: new ObjectId(session.user.id), // Ensure user can only delete their own
        });

        if (result.deletedCount === 0) {
            return { error: 'Keyword not found or you do not have permission to delete it.' };
        }

        return { success: true };
    } catch (error) {
        console.error('Failed to delete tracked keyword:', error);
        return { error: 'Could not delete tracked keyword.' };
    }
}
