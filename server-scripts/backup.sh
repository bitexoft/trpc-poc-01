#!/bin/bash
# backup.sh - Backup de la base de datos

BACKUP_DIR="/home/ubuntu/backups"
DATE=$(date +%Y%m%d_%H%M%S)
PROJECT_DIR="/home/ubuntu/trpc-project"

mkdir -p $BACKUP_DIR

echo "💾 Creando backup de la base de datos..."

# Copiar base de datos desde el volumen de Docker
docker run --rm \
    -v trpc-project_sqlite-data:/data \
    -v $BACKUP_DIR:/backup \
    alpine \
    cp /data/database.sqlite /backup/db_backup_$DATE.sqlite

# Comprimir
gzip $BACKUP_DIR/db_backup_$DATE.sqlite

# Mantener solo los últimos 7 backups
ls -t $BACKUP_DIR/db_backup_*.sqlite.gz | tail -n +8 | xargs -r rm

echo "✅ Backup creado: db_backup_$DATE.sqlite.gz"
echo "📍 Ubicación: $BACKUP_DIR"

# Listar backups existentes
echo ""
echo "📦 Backups disponibles:"
ls -lh $BACKUP_DIR/db_backup_*.sqlite.gz 2>/dev/null || echo "   No hay backups previos"