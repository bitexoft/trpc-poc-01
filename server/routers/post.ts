// server/routers/post.ts
import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../trpc';
import db from '../db';

// Define the type for database row
interface PostRow {
    id: number;
    title: string;
    content: string;
    authorId: number;
    createdAt: string;
}

export const postRouter = createTRPCRouter({
    // 📖 QUERY: Obtener todos los posts
    getAll: publicProcedure.query(() => {
        const posts = db.prepare('SELECT * FROM posts').all() as PostRow[];
        return posts.map(post => ({
            ...post,
            id: String(post.id),
            authorId: String(post.authorId),
            createdAt: new Date(post.createdAt),
        }));
    }),

    // 📖 QUERY: Obtener posts filtrados con PAGINACIÓN (MEJORADO)
    getFiltered: publicProcedure
        .input(
            z.object({
                authorId: z.string().optional(),
                limit: z.number().min(1).max(100).default(10),
                offset: z.number().min(0).default(0), // NUEVO: Para paginación
                search: z.string().optional(), // NUEVO: Búsqueda por título
            })
        )
        .query(({ input }) => {
            let query = 'SELECT * FROM posts WHERE 1=1';
            const params: any[] = [];

            if (input.authorId) {
                query += ' AND authorId = ?';
                params.push(input.authorId);
            }

            if (input.search) {
                query += ' AND (title LIKE ? OR content LIKE ?)';
                params.push(`%${input.search}%`, `%${input.search}%`);
            }

            query += ' ORDER BY createdAt DESC LIMIT ? OFFSET ?';
            params.push(input.limit, input.offset);

            const posts = db.prepare(query).all(...params) as PostRow[];

            // Obtener total de posts (para paginación)
            let countQuery = 'SELECT COUNT(*) as total FROM posts WHERE 1=1';
            const countParams: any[] = [];

            if (input.authorId) {
                countQuery += ' AND authorId = ?';
                countParams.push(input.authorId);
            }

            if (input.search) {
                countQuery += ' AND (title LIKE ? OR content LIKE ?)';
                countParams.push(`%${input.search}%`, `%${input.search}%`);
            }

            const { total } = db.prepare(countQuery).get(...countParams) as { total: number };

            return {
                posts: posts.map(post => ({
                    ...post,
                    id: String(post.id),
                    authorId: String(post.authorId),
                    createdAt: new Date(post.createdAt),
                })),
                pagination: {
                    total,
                    limit: input.limit,
                    offset: input.offset,
                    hasMore: input.offset + input.limit < total,
                },
            };
        }),

    // ✏️ MUTATION: Crear post
    create: publicProcedure
        .input(
            z.object({
                title: z.string().min(3, 'El título debe tener al menos 3 caracteres'),
                content: z.string().min(10, 'El contenido debe tener al menos 10 caracteres'),
                authorId: z.string(),
            })
        )
        .mutation(({ input }) => {
            // Verificar que el autor existe
            const author = db.prepare('SELECT id FROM users WHERE id = ?').get(input.authorId);
            if (!author) {
                throw new Error('El autor no existe');
            }

            const insert = db.prepare(
                'INSERT INTO posts (title, content, authorId, createdAt) VALUES (?, ?, ?, ?)'
            );
            const result = insert.run(
                input.title,
                input.content,
                input.authorId,
                new Date().toISOString()
            );

            return {
                id: String(result.lastInsertRowid),
                ...input,
                createdAt: new Date(),
            };
        }),

    // 🗑️ MUTATION: Eliminar post (NUEVO)
    delete: publicProcedure
        .input(z.object({ id: z.string() }))
        .mutation(({ input }) => {
            const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(input.id) as PostRow | undefined;
            if (!post) {
                throw new Error('Post no encontrado');
            }

            const deleteStmt = db.prepare('DELETE FROM posts WHERE id = ?');
            deleteStmt.run(input.id);

            return {
                success: true,
                message: 'Post eliminado exitosamente',
                deletedPost: {
                    ...post,
                    id: String(post.id),
                    authorId: String(post.authorId),
                },
            };
        }),
});