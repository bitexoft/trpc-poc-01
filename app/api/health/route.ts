// app/api/health/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Dynamic import to avoid build issues
        const dbModule = await import('@/server/db');
        const db = dbModule.default;

        // Verify database responds
        const result = db.prepare('SELECT 1 as health').get() as { health: number };

        if (result && result.health === 1) {
            return NextResponse.json(
                {
                    status: 'healthy',
                    timestamp: new Date().toISOString(),
                    database: 'connected',
                    environment: process.env.NODE_ENV
                },
                { status: 200 }
            );
        }

        throw new Error('Database check failed');
    } catch (error) {
        console.error('Health check failed:', error);
        return NextResponse.json(
            {
                status: 'unhealthy',
                timestamp: new Date().toISOString(),
                error: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 503 }
        );
    }
}

export const dynamic = 'force-dynamic';