import { createTRPCClient, httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import type { AppRouter } from "~/server/api/root";

export function createClient(token?: string | null) {
  return createTRPCClient<AppRouter>({
    links: [
      httpBatchLink({
        url: "/api/trpc",
        headers() {
          return token ? { authorization: `Bearer ${token}` } : {};
        },
        transformer: superjson,
      }),
    ],
  });
}

