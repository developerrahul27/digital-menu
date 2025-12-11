import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, publicProcedure, protectedProcedure } from "~/server/api/trpc";
import { generateOTP, getOTPExpiry } from "~/server/utils/otp";
import { sendVerificationEmail } from "~/server/utils/email";
import { signToken } from "~/server/utils/jwt";

export const authRouter = createTRPCRouter({
  requestCode: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        fullName: z.string().min(2).optional(),
        country: z.string().min(2).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const code = generateOTP();
      const expiresAt = getOTPExpiry();

      const existingUser = await ctx.db.user.findUnique({
        where: { email: input.email },
      });

      if (existingUser) {
        await ctx.db.verificationCode.create({
          data: {
            userId: existingUser.id,
            email: input.email,
            code,
            expiresAt,
          },
        });
      } else {
        if (!input.fullName || !input.country) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Full name and country are required for new users",
          });
        }

        await ctx.db.verificationCode.create({
          data: {
            email: input.email,
            code,
            expiresAt,
          },
        });
      }

      await sendVerificationEmail(input.email, code);

      return {
        success: true,
        message: "Verification code sent to your email",
      };
    }),

  verifyCode: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        code: z.string().length(6),
        fullName: z.string().min(2).optional(),
        country: z.string().min(2).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const verificationCode = await ctx.db.verificationCode.findFirst({
        where: {
          email: input.email,
          code: input.code,
          verified: false,
          expiresAt: {
            gt: new Date(),
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      if (!verificationCode) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid or expired verification code",
        });
      }

      await ctx.db.verificationCode.update({
        where: { id: verificationCode.id },
        data: { verified: true },
      });

      let user = await ctx.db.user.findUnique({
        where: { email: input.email },
      });

      if (!user) {
        if (!input.fullName || !input.country) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Full name and country are required for new users",
          });
        }

        user = await ctx.db.user.create({
          data: {
            email: input.email,
            fullName: input.fullName,
            country: input.country,
          },
        });
      }

      const token = await signToken({
        userId: user.id,
        email: user.email,
      });

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          country: user.country,
        },
      };
    }),

  me: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({
      where: { id: ctx.user.userId },
    });

    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      country: user.country,
    };
  }),
});

