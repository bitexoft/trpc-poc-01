// server/routers/user.ts
import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../trpc';
import { db } from '../db';

// 📊 Tipos para los datos de la base de datos
interface User {
    id: number;
    name: string;
    email: string;
    age: number;
}

export const userRouter = createTRPCRouter({
    // 📖 QUERY: Obtener todos los usuarios
    getAll: publicProcedure.query(() => {
        const users = db.prepare('SELECT * FROM users').all() as User[];
        return users;
    }),

    // 📖 QUERY: Obtener usuario por ID
    getById: publicProcedure
        .input(z.object({ id: z.string() }))
        .query(({ input }) => {
            const user = db
                .prepare('SELECT * FROM users WHERE id = ?')
                .get(input.id) as User | undefined;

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
            const result = db
                .prepare('INSERT INTO users (name, email, age) VALUES (?, ?, ?)')
                .run(input.name, input.email, input.age);

            const newUser = db
                .prepare('SELECT * FROM users WHERE id = ?')
                .get(result.lastInsertRowid) as User;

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
            // Construir la query dinámicamente solo con los campos proporcionados
            const updates: string[] = [];
            const values: any[] = [];

            if (input.name !== undefined) {
                updates.push('name = ?');
                values.push(input.name);
            }
            if (input.email !== undefined) {
                updates.push('email = ?');
                values.push(input.email);
            }
            if (input.age !== undefined) {
                updates.push('age = ?');
                values.push(input.age);
            }

            if (updates.length === 0) {
                throw new Error('No hay campos para actualizar');
            }

            values.push(input.id);
            const query = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;

            const result = db.prepare(query).run(...values);

            if (result.changes === 0) {
                throw new Error('Usuario no encontrado');
            }

            const updatedUser = db
                .prepare('SELECT * FROM users WHERE id = ?')
                .get(input.id) as User;

            return updatedUser;
        }),
});