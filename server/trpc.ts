// server/trpc.ts
import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson';
import { type Context } from './context';

// 🔧 Inicializar tRPC con el contexto
const t = initTRPC.context<Context>().create({
    transformer: superjson, // Para serializar Dates, Maps, Sets, etc.
});

// 🎯 Exportar utilidades reutilizables
export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;

// 🔐 Ejemplo de procedimiento protegido (opcional)
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
    // Verificar si hay usuario autenticado
    if (!ctx.session?.user) {
        throw new TRPCError({ code: 'UNAUTHORIZED' });
    }
    return next({
        ctx: {
            // Incluir el usuario en el contexto
            session: { ...ctx.session, user: ctx.session.user },
        },
    });
});