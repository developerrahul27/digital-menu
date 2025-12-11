import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import type { db as dbType } from "~/server/db";
import { deleteDishImage } from "~/lib/supabaseServer";

async function verifyRestaurantAccess(
  db: typeof dbType,
  restaurantId: string,
  userId: string,
) {
  const restaurant = await db.restaurant.findUnique({
    where: { id: restaurantId },
  });

  if (!restaurant) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Restaurant not found",
    });
  }

  if (restaurant.userId !== userId) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "You don't have access to this restaurant",
    });
  }

  return restaurant;
}

export const dishesRouter = createTRPCRouter({
  getByRestaurant: protectedProcedure
    .input(z.object({ restaurantId: z.string() }))
    .query(async ({ ctx, input }) => {
      await verifyRestaurantAccess(ctx.db, input.restaurantId, ctx.user.userId);

      const dishes = await ctx.db.dish.findMany({
        where: { restaurantId: input.restaurantId },
        orderBy: { createdAt: "desc" },
        include: {
          categories: {
            include: {
              category: true,
            },
          },
        },
      });

      return dishes;
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const dish = await ctx.db.dish.findUnique({
        where: { id: input.id },
        include: {
          categories: {
            include: {
              category: true,
            },
          },
        },
      });

      if (!dish) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Dish not found",
        });
      }

      await verifyRestaurantAccess(ctx.db, dish.restaurantId, ctx.user.userId);

      return dish;
    }),

  create: protectedProcedure
    .input(
      z.object({
        restaurantId: z.string(),
        name: z.string().min(2),
        description: z.string(),
        imageUrl: z.string().url().optional(),
        price: z.number().min(0),
        spiceLevel: z.number().min(0).max(5).optional(),
        categoryIds: z.array(z.string()),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await verifyRestaurantAccess(ctx.db, input.restaurantId, ctx.user.userId);

      const categories = await ctx.db.category.findMany({
        where: {
          id: { in: input.categoryIds },
          restaurantId: input.restaurantId,
        },
      });

      if (categories.length !== input.categoryIds.length) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Some categories are invalid",
        });
      }

      const dish = await ctx.db.dish.create({
        data: {
          name: input.name,
          description: input.description,
          imageUrl: input.imageUrl,
          price: input.price,
          spiceLevel: input.spiceLevel,
          restaurantId: input.restaurantId,
          categories: {
            create: input.categoryIds.map((categoryId) => ({
              categoryId,
            })),
          },
        },
        include: {
          categories: {
            include: {
              category: true,
            },
          },
        },
      });

      return dish;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(2).optional(),
        description: z.string().optional(),
        imageUrl: z.string().url().nullable().optional(),
        price: z.number().min(0).optional(),
        spiceLevel: z.number().min(0).max(5).nullable().optional(),
        categoryIds: z.array(z.string()).optional(),
        deleteOldImage: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const existingDish = await ctx.db.dish.findUnique({
        where: { id: input.id },
      });

      if (!existingDish) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Dish not found",
        });
      }

      await verifyRestaurantAccess(
        ctx.db,
        existingDish.restaurantId,
        ctx.user.userId,
      );

      if (input.deleteOldImage) {
        await deleteDishImage(input.deleteOldImage);
      }

      if (input.categoryIds) {
        const categories = await ctx.db.category.findMany({
          where: {
            id: { in: input.categoryIds },
            restaurantId: existingDish.restaurantId,
          },
        });

        if (categories.length !== input.categoryIds.length) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Some categories are invalid",
          });
        }

        await ctx.db.dishCategory.deleteMany({
          where: { dishId: input.id },
        });

        await ctx.db.dishCategory.createMany({
          data: input.categoryIds.map((categoryId) => ({
            dishId: input.id,
            categoryId,
          })),
        });
      }

      const dish = await ctx.db.dish.update({
        where: { id: input.id },
        data: {
          name: input.name,
          description: input.description,
          imageUrl: input.imageUrl,
          price: input.price,
          spiceLevel: input.spiceLevel,
        },
        include: {
          categories: {
            include: {
              category: true,
            },
          },
        },
      });

      return dish;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const dish = await ctx.db.dish.findUnique({
        where: { id: input.id },
      });

      if (!dish) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Dish not found",
        });
      }

      await verifyRestaurantAccess(ctx.db, dish.restaurantId, ctx.user.userId);

      await ctx.db.dish.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

