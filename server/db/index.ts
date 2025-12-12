// server/db/index.ts
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// 🗄️ Asegurar que el directorio existe
const dbDir = path.join(process.cwd(), 'server', 'db');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// 🗄️ Crear/conectar a la base de datos SQLite
const dbPath = path.join(dbDir, 'database.sqlite');
export const db = new Database(dbPath);

// 🔧 Habilitar foreign keys
db.pragma('foreign_keys = ON');

// 📊 Crear tablas si no existen
const initDb = () => {
    // Tabla de usuarios
    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            age INTEGER NOT NULL
        )
    `);

    // Tabla de posts
    db.exec(`
        CREATE TABLE IF NOT EXISTS posts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            authorId INTEGER NOT NULL,
            createdAt TEXT NOT NULL,
            FOREIGN KEY (authorId) REFERENCES users(id)
        )
    `);

    // 🌱 Insertar datos de ejemplo solo si las tablas están vacías
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };

    if (userCount.count === 0) {
        console.log('📝 Insertando datos de ejemplo...');

        // Insertar usuarios
        const insertUser = db.prepare(`
            INSERT INTO users (name, email, age) 
            VALUES (?, ?, ?)
        `);

        insertUser.run('Alice', 'alice@example.com', 28);
        insertUser.run('Bob', 'bob@example.com', 35);
        insertUser.run('Charlie', 'charlie@example.com', 22);

        // Insertar posts
        const insertPost = db.prepare(`
            INSERT INTO posts (title, content, authorId, createdAt) 
            VALUES (?, ?, ?, ?)
        `);

        insertPost.run(
            'Introducción a tRPC',
            'tRPC es increíble...',
            1,
            new Date('2024-01-01').toISOString()
        );

        insertPost.run(
            'TypeScript Tips',
            'Mejora tu código...',
            2,
            new Date('2024-01-15').toISOString()
        );

        console.log('✅ Datos de ejemplo insertados correctamente');
    }
};

// 🚀 Inicializar la base de datos
initDb();

console.log('✅ Base de datos SQLite inicializada en:', dbPath);

export default db;
