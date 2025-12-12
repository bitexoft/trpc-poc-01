// server/routers/_app.ts
import { createTRPCRouter, publicProcedure } from '../trpc';
import { userRouter } from './user';
import { postRouter } from './post';
import { z } from 'zod';
// 🗄️ Importar la base de datos para inicializarla
import '../db';

// 🌟 Router principal que agrupa todos los sub-routers
export const appRouter = createTRPCRouter({
    // 👋 Procedimiento simple de saludo
    hello: publicProcedure
        .input(z.object({ name: z.string().optional() }))
        .query(({ input }) => {
            return {
                message: input.name
                    ? `¡Hola, ${input.name} desde tRPC!`
                    : '¡Hola Mundo desde tRPC!',
            };
        }),

    // 📦 Sub-routers organizados por dominio
    user: userRouter,
    post: postRouter,
});

// 🔑 Exportar el TIPO del router (crucial para el cliente)
export type AppRouter = typeof appRouter;