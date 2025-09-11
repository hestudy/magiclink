import { z } from 'zod'
import { createTRPCRouter, publicProcedure } from '../trpc'

export const healthRouter = createTRPCRouter({
  ping: publicProcedure.query(() => {
    return { message: 'pong', timestamp: new Date() }
  }),

  echo: publicProcedure
    .input(z.object({ text: z.string() }))
    .query(({ input }) => {
      return { echo: input.text }
    }),
})