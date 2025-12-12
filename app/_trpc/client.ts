// app/_trpc/client.tsx
'use client';

import { createTRPCReact } from '@trpc/react-query';
import { type AppRouter } from '@/server/routers/_app';

// 🎯 Cliente tipado de tRPC
export const trpc = createTRPCReact<AppRouter>();