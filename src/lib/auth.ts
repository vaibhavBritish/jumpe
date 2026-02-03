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
import CredentialsProvider from 'next-auth/providers/credentials';
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";
import bcrypt from 'bcryptjs';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: MongoDBAdapter(clientPromise as any),
  session: { strategy: "jwt" },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    CredentialsProvider({
        name: 'Credentials',
        credentials: {
          email: { label: "Email", type: "email" },
          password: {  label: "Password", type: "password" }
        },
        async authorize(credentials) {
            if (!credentials?.email || !credentials.password) {
                return null;
            }

            const client = await clientPromise;
            // The adapter uses 'users' collection by default
            const usersCollection = client.db().collection("users");
            const user = await usersCollection.findOne({ email: credentials.email as string });

            if (!user) {
                return null;
            }

            // If user signed up via OAuth provider, they won't have a password
            if (!user.password) {
                return null;
            }

            const isPasswordValid = await bcrypt.compare(
                credentials.password as string,
                user.password as string
            );

            if (!isPasswordValid) {
                return null;
            }
            
            // The user object returned here is what will be encoded in the JWT
            return { id: user._id.toString(), name: user.name, email: user.email, image: user.image };
        }
    })
  ],
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  callbacks: {
    async jwt({ token, user }) {
      if (user) { // user is only available on sign-in
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
  }
});
