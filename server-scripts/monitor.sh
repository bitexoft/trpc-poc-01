#!/bin/bash
# monitor.sh - Monitorear estado de la aplicación

cd /home/ubuntu/trpc-project

echo "╔════════════════════════════════════════════════════════╗"
echo "║          MONITOR DE APLICACIÓN TRPC                    ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

echo "📊 Estado de los contenedores:"
echo "────────────────────────────────"
docker-compose ps
echo ""

echo "💾 Uso de disco:"
echo "────────────────────────────────"
df -h | grep -E "Filesystem|/$|/dev/xvda"
echo ""

echo "🧠 Uso de memoria:"
echo "────────────────────────────────"
free -h
echo ""

echo "🐳 Estadísticas de Docker:"
echo "────────────────────────────────"
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}"
echo ""

echo "🏥 Health Check:"
echo "────────────────────────────────"
curl -s http://localhost:3000/api/health | jq '.' || echo "❌ Health check falló"
echo ""

echo "📈 Últimos logs (últimas 20 líneas):"
echo "────────────────────────────────"
docker-compose logs --tail=20 app
echo ""

echo "🔍 Volúmenes de Docker:"
echo "────────────────────────────────"
docker volume ls | grep trpc