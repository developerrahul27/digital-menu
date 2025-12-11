import { authRouter } from "~/server/api/routers/auth";
import { restaurantsRouter } from "~/server/api/routers/restaurants";
import { categoriesRouter } from "~/server/api/routers/categories";
import { dishesRouter } from "~/server/api/routers/dishes";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";


export const appRouter = createTRPCRouter({
  auth: authRouter,
  restaurants: restaurantsRouter,
  categories: categoriesRouter,
  dishes: dishesRouter,
});

export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);
