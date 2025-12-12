// server/context.ts
import { type FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch';

// 🧩 Definir el tipo de contexto
export type Context = {
    session: {
        user?: {
            id: string;
            name: string;
            email: string;
        };
    } | null;
    headers: Headers;
};

// 🏗️ Función para crear el contexto por cada request
export async function createContext(
    opts: FetchCreateContextFnOptions
): Promise<Context> {
    // Aquí podrías:
    // 1. Verificar tokens de autenticación
    // 2. Obtener sesión de cookies
    // 3. Conectar a la base de datos

    // Para este ejemplo, simulamos una sesión
    const session = {
        user: {
            id: '1',
            name: 'Usuario Demo',
            email: 'demo@example.com',
        },
    };

    return {
        session,
        headers: opts.req.headers,
    };
}