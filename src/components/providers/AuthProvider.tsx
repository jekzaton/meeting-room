"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";

function UnauthorizedRedirectListener() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleUnauthorized = () => {
      if (!pathname.endsWith("/login")) {
        router.push("/login");
      }
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [router, pathname]);

  return null;
}

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";

  return (
    <SessionProvider basePath={`${basePath}/api/auth`}>
      <UnauthorizedRedirectListener />
      {children}
    </SessionProvider>
  );
}
