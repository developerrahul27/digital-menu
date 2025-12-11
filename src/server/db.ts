import { PrismaClient } from "../../generated/prisma";
import { env } from "~/env";

declare global {
  var prisma: PrismaClient | undefined;
}

const createPrismaClient = () =>
  new PrismaClient({
    log:
      env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    datasources: {
      db: {
        url: env.DATABASE_URL,
      },
    },
  });

export const prisma =
  global.prisma ??
  createPrismaClient();

if (env.NODE_ENV !== "production") {
  global.prisma = prisma;
}

export const db = prisma;
