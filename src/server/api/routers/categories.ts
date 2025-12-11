import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const categoriesRouter = createTRPCRouter({
  getByRestaurant: protectedProcedure
    .input(z.object({ restaurantId: z.string() }))
    .query(async ({ ctx, input }) => {
      const restaurant = await ctx.db.restaurant.findUnique({
        where: { id: input.restaurantId },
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

      const categories = await ctx.db.category.findMany({
        where: { restaurantId: input.restaurantId },
        orderBy: { order: "asc" },
        include: {
          _count: {
            select: { dishes: true },
          },
        },
      });

      return categories;
    }),

  create: protectedProcedure
    .input(
      z.object({
        restaurantId: z.string(),
        name: z.string().min(2),
        order: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const restaurant = await ctx.db.restaurant.findUnique({
        where: { id: input.restaurantId },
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

      const maxOrder = await ctx.db.category.findFirst({
        where: { restaurantId: input.restaurantId },
        orderBy: { order: "desc" },
        select: { order: true },
      });

      const category = await ctx.db.category.create({
        data: {
          name: input.name,
          restaurantId: input.restaurantId,
          order: input.order ?? (maxOrder?.order ?? 0) + 1,
        },
      });

      return category;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(2).optional(),
        order: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const category = await ctx.db.category.findUnique({
        where: { id: input.id },
        include: { restaurant: true },
      });

      if (!category) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Category not found",
        });
      }

      if (category.restaurant.userId !== ctx.user.userId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You don't have access to this category",
        });
      }

      const updatedCategory = await ctx.db.category.update({
        where: { id: input.id },
        data: {
          name: input.name,
          order: input.order,
        },
      });

      return updatedCategory;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const category = await ctx.db.category.findUnique({
        where: { id: input.id },
        include: { restaurant: true },
      });

      if (!category) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Category not found",
        });
      }

      if (category.restaurant.userId !== ctx.user.userId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You don't have access to this category",
        });
      }

      await ctx.db.category.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),

  reorder: protectedProcedure
    .input(
      z.object({
        restaurantId: z.string(),
        categoryIds: z.array(z.string()),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const restaurant = await ctx.db.restaurant.findUnique({
        where: { id: input.restaurantId },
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

      await Promise.all(
        input.categoryIds.map((categoryId, index) =>
          ctx.db.category.update({
            where: { id: categoryId },
            data: { order: index },
          }),
        ),
      );

      return { success: true };
    }),
});

