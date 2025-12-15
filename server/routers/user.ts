// server/routers/user.ts
import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../trpc';
import db from '../db';

// Define the User type from the database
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
        return users.map(user => ({
            ...user,
            id: String(user.id),
        }));
    }),

    // 📖 QUERY: Obtener usuario por ID
    getById: publicProcedure
        .input(z.object({ id: z.string() }))
        .query(({ input }) => {
            const user = db.prepare('SELECT * FROM users WHERE id = ?').get(input.id) as User | undefined;
            if (!user) {
                throw new Error('Usuario no encontrado');
            }
            return { ...user, id: String(user.id) };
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
            const insert = db.prepare(
                'INSERT INTO users (name, email, age) VALUES (?, ?, ?)'
            );
            const result = insert.run(input.name, input.email, input.age);

            return {
                id: String(result.lastInsertRowid),
                ...input,
            };
        }),

    // ✏️ MUTATION: Actualizar usuario
    update: publicProcedure
        .input(
            z.object({
                id: z.string(),
                name: z.string().min(2).optional(),
                email: z.string().email().optional(),
                age: z.number().min(18).optional(),
            })
        )
        .mutation(({ input }) => {
            const { id, ...data } = input;

            // Construir query dinámicamente
            const updates: string[] = [];
            const values: any[] = [];

            if (data.name !== undefined) {
                updates.push('name = ?');
                values.push(data.name);
            }
            if (data.email !== undefined) {
                updates.push('email = ?');
                values.push(data.email);
            }
            if (data.age !== undefined) {
                updates.push('age = ?');
                values.push(data.age);
            }

            if (updates.length === 0) {
                throw new Error('No hay campos para actualizar');
            }

            values.push(id);

            const update = db.prepare(
                `UPDATE users SET ${updates.join(', ')} WHERE id = ?`
            );
            const result = update.run(...values);

            if (result.changes === 0) {
                throw new Error('Usuario no encontrado');
            }

            // Obtener usuario actualizado
            const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User;
            return { ...user, id: String(user.id) };
        }),

    // 🗑️ MUTATION: Eliminar usuario (NUEVO)
    delete: publicProcedure
        .input(z.object({ id: z.string() }))
        .mutation(({ input }) => {
            // Verificar si el usuario existe
            const user = db.prepare('SELECT * FROM users WHERE id = ?').get(input.id) as User | undefined;
            if (!user) {
                throw new Error('Usuario no encontrado');
            }

            // Verificar si tiene posts (integridad referencial)
            const postsCount = db
                .prepare('SELECT COUNT(*) as count FROM posts WHERE authorId = ?')
                .get(input.id) as { count: number };

            if (postsCount.count > 0) {
                throw new Error(
                    `No se puede eliminar el usuario porque tiene ${postsCount.count} post(s) asociados`
                );
            }

            // Eliminar usuario
            const deleteStmt = db.prepare('DELETE FROM users WHERE id = ?');
            deleteStmt.run(input.id);

            return {
                success: true,
                message: 'Usuario eliminado exitosamente',
                deletedUser: { ...user, id: String(user.id) },
            };
        }),
});