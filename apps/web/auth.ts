import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"

export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: process.env.AUTH_SECRET, 
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        console.log(" 1. Authorize: Sending request to Backend...");
        
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials),
          });

          const user = await res.json();
          console.log(" 2. Backend Response:", JSON.stringify(user, null, 2));

          if (res.ok && user && user.data) {
            // Return the actual user data object
            return user.data; 
          }
          return null;
        } catch (e) {
          console.error(" Auth Error:", e);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // This runs when the user first logs in
      if (user) {
        console.log(" 3. JWT Callback (Initial Login) - User received:", user);
        token.id = user.id || (user as any)._id; // Capture the ID
      }
      return token;
    },
    async session({ session, token }: any) {
      // This runs whenever the frontend asks "Who is logged in?"
      if (session.user) {
        session.user.id = token.id; // Pass ID to session
        console.log(" 4. Session Callback - Final ID attached:", session.user.id);
      } else {
        console.log(" 4. Session Callback - NO USER FOUND");
      }
      return session;
    },
  },
})