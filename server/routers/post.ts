// server/routers/post.ts
import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../trpc';

// 📊 Datos de ejemplo
const posts = [
    { id: '1', title: 'Introducción a tRPC', content: 'tRPC es increíble...', authorId: '1', createdAt: new Date('2024-01-01') },
    { id: '2', title: 'TypeScript Tips', content: 'Mejora tu código...', authorId: '2', createdAt: new Date('2024-01-15') },
];

export const postRouter = createTRPCRouter({
    // 📖 QUERY: Obtener todos los posts
    getAll: publicProcedure.query(() => {
        return posts;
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
            let filteredPosts = posts;

            if (input.authorId) {
                filteredPosts = filteredPosts.filter((p) => p.authorId === input.authorId);
            }

            return filteredPosts.slice(0, input.limit);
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
            const newPost = {
                id: String(posts.length + 1),
                ...input,
                createdAt: new Date(),
            };
            posts.push(newPost);
            return newPost;
        }),
});