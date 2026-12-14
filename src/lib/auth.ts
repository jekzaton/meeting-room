import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";

export const { handlers, auth, signIn, signOut } = NextAuth({
  basePath: `${basePath}/api/auth`,
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60, // 8 ชั่วโมง
  },
  pages: {
    signIn: `${basePath}/login`,
    error: `${basePath}/login`,
  },
  providers: [
    // 1. Login ปกติด้วย Username & Password (ตรวจทั้งตาราง admin_accounts และ users)
    Credentials({
      id: "credentials",
      name: "Username & Password",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const username = String(credentials?.username || "").trim();
        const password = String(credentials?.password || "");
        if (!username || !password) return null;

        // 1.1 ตรวจสอบจากตาราง admin_accounts -> role: ADMIN
        const admin = await prisma.adminAccount.findUnique({
          where: { username },
        });
        if (admin && admin.isActive) {
          const isValid = await bcrypt.compare(password, admin.passwordHash);
          if (isValid) {
            await prisma.adminAccount.update({
              where: { id: admin.id },
              data: { lastLoginAt: new Date() },
            });
            return {
              id: admin.id,
              name: admin.fullName,
              email: admin.email || `${admin.username}@admin.local`,
              role: "ADMIN",
              accountTable: "ADMIN",
            };
          }
        }

        // 1.2 ตรวจสอบจากตาราง users -> role: USER
        const user = await prisma.user.findUnique({
          where: { username },
        });
        if (user && user.isActive && user.passwordHash) {
          const isValid = await bcrypt.compare(password, user.passwordHash);
          if (isValid) {
            return {
              id: user.id,
              name: user.fullName,
              email: user.email || `${user.username}@user.local`,
              role: "USER",
              accountTable: "USER",
              hnameTh: user.hnameTh || "",
            };
          }
        }

        return null;
      },
    }),

    // 2. Login ผ่าน Provider ID
    Credentials({
      id: "provider-id-token",
      name: "Provider ID",
      credentials: {
        userId: { type: "text" },
      },
      async authorize(credentials) {
        const userId = String(credentials?.userId || "");
        if (!userId) return null;

        const user = await prisma.user.findUnique({
          where: { id: userId },
        });
        if (!user || !user.isActive) return null;

        return {
          id: user.id,
          name: user.fullName,
          email: user.email || "",
          role: "USER",
          accountTable: "USER",
          hnameTh: user.hnameTh || "",
        };
      },
    }),
  ],
  callbacks: {
<<<<<<< HEAD
    async redirect({ url, baseUrl }) {
      const origin = new URL(baseUrl).origin;
      if (url.startsWith("/")) {
        const pathWithBase = url.startsWith(basePath)
          ? url
          : `${basePath}${url}`;
        return `${origin}${pathWithBase}`;
      }
      if (url.startsWith(origin)) {
        return url;
      }
      return `${origin}${basePath}`;
    },
=======
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: "ADMIN" | "USER" }).role || "USER";
        token.accountTable =
          (user as { accountTable?: "ADMIN" | "USER" }).accountTable || "USER";
        token.hnameTh = (user as { hnameTh?: string }).hnameTh || "";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id || "");
        (session.user as { role?: string }).role = String(token.role || "USER");
        (session.user as { accountTable?: string }).accountTable = String(
          token.accountTable || "USER",
        );
        (session.user as { hnameTh?: string }).hnameTh = String(
          token.hnameTh || "",
        );
      }
      return session;
    },
  },
});
