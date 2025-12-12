// server/routers/post.ts
import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../trpc';
import { db } from '../db';

// 📊 Tipos para los datos de la base de datos
interface Post {
    id: number;
    title: string;
    content: string;
    authorId: number;
    createdAt: string;
}

export const postRouter = createTRPCRouter({
    // 📖 QUERY: Obtener todos los posts
    getAll: publicProcedure.query(() => {
        const posts = db.prepare('SELECT * FROM posts').all() as Post[];

        // Convertir las fechas de string a Date
        return posts.map(post => ({
            ...post,
            createdAt: new Date(post.createdAt),
        }));
    }),

    // 📖 QUERY: Obtener posts con filtro
    getFiltered: publicProcedure
        .input(
            z.object({
                authorId: z.string().optional(),
                limit: z.number().min(1).max(100).default(10),
            })
        )
        .query(({ input }) => {
            let query = 'SELECT * FROM posts';
            const params: any[] = [];

            if (input.authorId) {
                query += ' WHERE authorId = ?';
                params.push(input.authorId);
            }

            query += ' LIMIT ?';
            params.push(input.limit);

            const posts = db.prepare(query).all(...params) as Post[];

            // Convertir las fechas de string a Date
            return posts.map(post => ({
                ...post,
                createdAt: new Date(post.createdAt),
            }));
        }),

    // ✏️ MUTATION: Crear post
    create: publicProcedure
        .input(
            z.object({
                title: z.string().min(3),
                content: z.string().min(10),
                authorId: z.string(),
            })
        )
        .mutation(({ input }) => {
            const createdAt = new Date().toISOString();

            const result = db
                .prepare('INSERT INTO posts (title, content, authorId, createdAt) VALUES (?, ?, ?, ?)')
                .run(input.title, input.content, input.authorId, createdAt);

            const newPost = db
                .prepare('SELECT * FROM posts WHERE id = ?')
                .get(result.lastInsertRowid) as Post;

            return {
                ...newPost,
                createdAt: new Date(newPost.createdAt),
            };
        }),
});