// server/routers/user.ts
import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../trpc';

// 📊 Datos de ejemplo (en producción, esto vendría de una DB)
const users = [
    { id: '1', name: 'Alice', email: 'alice@example.com', age: 28 },
    { id: '2', name: 'Bob', email: 'bob@example.com', age: 35 },
    { id: '3', name: 'Charlie', email: 'charlie@example.com', age: 22 },
];

export const userRouter = createTRPCRouter({
    // 📖 QUERY: Obtener todos los usuarios
    getAll: publicProcedure.query(() => {
        return users;
    }),

    // 📖 QUERY: Obtener usuario por ID
    getById: publicProcedure
        .input(z.object({ id: z.string() }))
        .query(({ input }) => {
            const user = users.find((u) => u.id === input.id);
            if (!user) {
                throw new Error('Usuario no encontrado');
            }
            return user;
        }),

    // ✏️ MUTATION: Crear un nuevo usuario
    create: publicProcedure
        .input(
            z.object({
                name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
                email: z.string().email('Email inválido'),
                age: z.number().min(18, 'Debe ser mayor de 18 años'),
            })
        )
        .mutation(({ input }) => {
            const newUser = {
                id: String(users.length + 1),
                ...input,
            };
            users.push(newUser);
            return newUser;
        }),

    // ✏️ MUTATION: Actualizar usuario
    update: publicProcedure
        .input(
            z.object({
                id: z.string(),
                name: z.string().optional(),
                email: z.string().email().optional(),
                age: z.number().min(18).optional(),
            })
        )
        .mutation(({ input }) => {
            const userIndex = users.findIndex((u) => u.id === input.id);
            if (userIndex === -1) {
                throw new Error('Usuario no encontrado');
            }

            users[userIndex] = { ...users[userIndex], ...input };
            return users[userIndex];
        }),
});