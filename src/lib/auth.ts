/**
 * In your Google Cloud Console, you must add an "Authorized redirect URI".
 * This URI is where Google will send the user back to after they sign in.
 *
 * The value you need to add is your application's public preview URL,
 * with "/api/auth/callback/google" appended to it.
 *
 * For example:
 * https://your-preview-url.web.app/api/auth/callback/google
 *
 * This same public URL must also be set as the value for the `AUTH_URL`
 * environment variable in your .env file.
 */
import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: MongoDBAdapter(clientPromise as any),
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  secret: process.env.AUTH_SECRET,
  trustHost: true,
});
