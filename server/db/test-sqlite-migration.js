// test-sqlite-migration.js
const Database = require('better-sqlite3');
const path = require('path');

// Ruta correcta desde la raíz del proyecto
const dbPath = path.join(process.cwd(), 'server', 'db', 'database.sqlite');

console.log('🔍 Verificando migración a SQLite...\n');
console.log('📍 Ruta de base de datos:', dbPath, '\n');

try {
    const db = new Database(dbPath, { readonly: true });

    // 1. Verificar tablas
    console.log('1️⃣ Verificando estructura de tablas:');
    const tables = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name NOT LIKE 'sqlite_%'
  `).all();

    console.log('   Tablas encontradas:', tables.map(t => t.name).join(', '));

    // 2. Verificar datos de usuarios
    console.log('\n2️⃣ Verificando usuarios:');
    const users = db.prepare('SELECT * FROM users').all();
    console.log(`   Total usuarios: ${users.length}`);
    users.forEach(u => {
        console.log(`   - ${u.name} (${u.email}) - ${u.age} años`);
    });

    // 3. Verificar datos de posts
    console.log('\n3️⃣ Verificando posts:');
    const posts = db.prepare('SELECT * FROM posts').all();
    console.log(`   Total posts: ${posts.length}`);
    posts.forEach(p => {
        console.log(`   - "${p.title}" por usuario ID ${p.authorId}`);
    });

    // 4. Verificar foreign keys
    console.log('\n4️⃣ Verificando integridad referencial:');
    const fkEnabled = db.pragma('foreign_keys');
    console.log(`   Foreign keys: ${fkEnabled[0].foreign_keys ? '✅ ACTIVO' : '❌ INACTIVO'}`);

    // 5. Verificar índices
    console.log('\n5️⃣ Verificando índices:');
    const indexes = db.prepare(`
    SELECT name, tbl_name FROM sqlite_master 
    WHERE type='index' AND name NOT LIKE 'sqlite_%'
  `).all();

    if (indexes.length > 0) {
        indexes.forEach(idx => {
            console.log(`   - ${idx.name} en tabla ${idx.tbl_name}`);
        });
    } else {
        console.log('   ⚠️ No hay índices personalizados (considera agregarlos)');
    }

    console.log('\n✅ Migración verificada exitosamente!\n');

    db.close();
} catch (error) {
    console.error('❌ Error durante verificación:', error.message);
    console.error('\n💡 Sugerencia: Asegúrate de que el servidor esté corriendo (npm run dev) para que se cree la base de datos.\n');
    process.exit(1);
}