import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "~/server/api/trpc";

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const restaurantsRouter = createTRPCRouter({
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const restaurants = await ctx.db.restaurant.findMany({
      where: { userId: ctx.user.userId },
      orderBy: { createdAt: "desc" },
    });

    return restaurants;
  }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const restaurant = await ctx.db.restaurant.findUnique({
        where: { id: input.id },
        include: {
          categories: {
            orderBy: { order: "asc" },
          },
        },
      });

      if (!restaurant) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Restaurant not found",
        });
      }

      if (restaurant.userId !== ctx.user.userId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You don't have access to this restaurant",
        });
      }

      return restaurant;
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const restaurant = await ctx.db.restaurant.findUnique({
        where: { slug: input.slug },
        include: {
          categories: {
            orderBy: { order: "asc" },
            include: {
              dishes: {
                include: {
                  dish: true,
                },
              },
            },
          },
        },
      });

      if (!restaurant) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Restaurant not found",
        });
      }

      return restaurant;
    }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2),
        location: z.string().min(2),
        slug: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const slug = input.slug ?? generateSlug(input.name);

      const existingRestaurant = await ctx.db.restaurant.findUnique({
        where: { slug },
      });

      if (existingRestaurant) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "A restaurant with this slug already exists",
        });
      }

      const restaurant = await ctx.db.restaurant.create({
        data: {
          name: input.name,
          location: input.location,
          slug,
          userId: ctx.user.userId,
        },
      });

      return restaurant;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(2).optional(),
        location: z.string().min(2).optional(),
        slug: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const restaurant = await ctx.db.restaurant.findUnique({
        where: { id: input.id },
      });

      if (!restaurant) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Restaurant not found",
        });
      }

      if (restaurant.userId !== ctx.user.userId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You don't have access to this restaurant",
        });
      }

      if (input.slug && input.slug !== restaurant.slug) {
        const existingRestaurant = await ctx.db.restaurant.findUnique({
          where: { slug: input.slug },
        });

        if (existingRestaurant) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "A restaurant with this slug already exists",
          });
        }
      }

      const updatedRestaurant = await ctx.db.restaurant.update({
        where: { id: input.id },
        data: {
          name: input.name,
          location: input.location,
          slug: input.slug,
        },
      });

      return updatedRestaurant;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const restaurant = await ctx.db.restaurant.findUnique({
        where: { id: input.id },
      });

      if (!restaurant) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Restaurant not found",
        });
      }

      if (restaurant.userId !== ctx.user.userId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You don't have access to this restaurant",
        });
      }

      await ctx.db.restaurant.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

