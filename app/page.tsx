// app/page.tsx
'use client';

import { trpc } from './_trpc/client';
import { useState } from 'react';

export default function Home() {
    const [userName, setUserName] = useState('');
    const [newUserName, setNewUserName] = useState('');
    const [newUserEmail, setNewUserEmail] = useState('');
    const [newUserAge, setNewUserAge] = useState('25');

    // 📖 QUERY: Obtener saludo
    const helloQuery = trpc.hello.useQuery({ name: userName || undefined });

    // 📖 QUERY: Obtener todos los usuarios
    const usersQuery = trpc.user.getAll.useQuery();

    // 📖 QUERY: Obtener todos los posts
    const postsQuery = trpc.post.getAll.useQuery();

    // ✏️ MUTATION: Crear usuario
    const createUserMutation = trpc.user.create.useMutation({
        onSuccess: () => {
            // Invalidar el caché para refrescar la lista
            usersQuery.refetch();
            setNewUserName('');
            setNewUserEmail('');
            setNewUserAge('25');
        },
    });

    const handleCreateUser = (e: React.FormEvent) => {
        e.preventDefault();
        createUserMutation.mutate({
            name: newUserName,
            email: newUserEmail,
            age: parseInt(newUserAge),
        });
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-5xl font-bold text-center mb-2 text-indigo-900">
                    🚀 tRPC + Next.js Demo
                </h1>
                <p className="text-center text-gray-600 mb-12">
                    Type-Safe APIs sin esfuerzo
                </p>

                {/* Sección 1: Query Simple */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-indigo-800">
                        👋 Query Simple
                    </h2>
                    <div className="flex gap-4 mb-4">
                        <input
                            type="text"
                            placeholder="Tu nombre (opcional)"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                    </div>
                    {helloQuery.isLoading && (
                        <p className="text-gray-500">Cargando...</p>
                    )}
                    {helloQuery.data && (
                        <div className="bg-indigo-50 p-4 rounded-lg">
                            <p className="text-lg text-indigo-900 font-medium">
                                {helloQuery.data.message}
                            </p>
                        </div>
                    )}
                </div>

                {/* Sección 2: Lista de Usuarios */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-indigo-800">
                        👥 Usuarios
                    </h2>
                    {usersQuery.isLoading && (
                        <p className="text-gray-500">Cargando usuarios...</p>
                    )}
                    {usersQuery.data && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {usersQuery.data.map((user) => (
                                <div
                                    key={user.id}
                                    className="bg-gradient-to-br from-indigo-50 to-blue-50 p-4 rounded-lg border border-indigo-200"
                                >
                                    <h3 className="font-semibold text-lg text-indigo-900">
                                        {user.name}
                                    </h3>
                                    <p className="text-gray-600 text-sm">{user.email}</p>
                                    <p className="text-gray-500 text-sm mt-1">
                                        Edad: {user.age} años
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Sección 3: Crear Usuario (Mutation) */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-indigo-800">
                        ✨ Crear Usuario (Mutation)
                    </h2>
                    <form onSubmit={handleCreateUser} className="space-y-4">
                        <input
                            type="text"
                            placeholder="Nombre"
                            value={newUserName}
                            onChange={(e) => setNewUserName(e.target.value)}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                        <input
                            type="email"
                            placeholder="Email"
                            value={newUserEmail}
                            onChange={(e) => setNewUserEmail(e.target.value)}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                        <input
                            type="number"
                            placeholder="Edad"
                            value={newUserAge}
                            onChange={(e) => setNewUserAge(e.target.value)}
                            required
                            min="18"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                        <button
                            type="submit"
                            disabled={createUserMutation.isPending}
                            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {createUserMutation.isPending ? 'Creando...' : 'Crear Usuario'}
                        </button>
                    </form>
                    {createUserMutation.isError && (
                        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">
                            Error: {createUserMutation.error.message}
                        </div>
                    )}
                    {createUserMutation.isSuccess && (
                        <div className="mt-4 bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg">
                            ¡Usuario creado exitosamente!
                        </div>
                    )}
                </div>

                {/* Sección 4: Posts */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-2xl font-semibold mb-4 text-indigo-800">
                        📝 Posts
                    </h2>
                    {postsQuery.isLoading && (
                        <p className="text-gray-500">Cargando posts...</p>
                    )}
                    {postsQuery.data && (
                        <div className="space-y-4">
                            {postsQuery.data.map((post) => (
                                <div
                                    key={post.id}
                                    className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg border border-purple-200"
                                >
                                    <h3 className="font-semibold text-lg text-purple-900">
                                        {post.title}
                                    </h3>
                                    <p className="text-gray-700 mt-2">{post.content}</p>
                                    <p className="text-gray-500 text-sm mt-2">
                                        Autor ID: {post.authorId} • {post.createdAt.toLocaleDateString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
