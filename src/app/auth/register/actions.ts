'use server';

import { z } from 'zod';
import clientPromise from '@/lib/mongodb';
import bcrypt from 'bcryptjs';

const RegisterSchema = z.object({
    email: z.string().email('Invalid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters long.'),
});

export async function registerUser(values: unknown) {
    const validatedFields = RegisterSchema.safeParse(values);

    if (!validatedFields.success) {
        return { error: 'Invalid fields.' };
    }

    const { email, password } = validatedFields.data;
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const client = await clientPromise;
        const db = client.db();
        const usersCollection = db.collection('users');

        const existingUser = await usersCollection.findOne({ email });
        if (existingUser) {
            return { error: 'An account with this email already exists.' };
        }

        await usersCollection.insertOne({
            email,
            password: hashedPassword,
            name: email.split('@')[0], // default name
            emailVerified: null, // email is not verified yet.
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        return { success: 'User registered successfully!' };
    } catch (error) {
        console.error('Registration error:', error);
        return { error: 'Something went wrong during registration.' };
    }
}
