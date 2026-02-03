'use server';

import { z } from 'zod';
import prisma from '@/lib/prisma';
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
        const existingUser = await prisma.user.findFirst({
            where: { email: { equals: email, mode: 'insensitive' } },
        });

        if (existingUser) {
            return { error: 'An account with this email already exists.' };
        }

        await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name: email.split('@')[0], // default name
            },
        });

        return { success: 'User registered successfully!' };
    } catch (error) {
        console.error('Registration error:', error);
        return { error: 'Something went wrong during registration.' };
    }
}
