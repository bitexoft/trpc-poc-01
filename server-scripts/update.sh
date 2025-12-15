#!/bin/bash
# update.sh - Actualizar aplicación (ejecutar en el servidor)

set -e

cd /home/ubuntu/trpc-project

echo "🔄 Actualizando aplicación..."

# Detener contenedores
echo "🛑 Deteniendo contenedores..."
docker-compose down

# Rebuild
echo "🔨 Reconstruyendo imagen..."
docker-compose build

# Iniciar
echo "🚀 Iniciando contenedores..."
docker-compose up -d

# Limpiar
echo "🧹 Limpiando imágenes antiguas..."
docker image prune -f

# Verificar
echo "✅ Actualización completada!"
echo ""
docker-compose ps