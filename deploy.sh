#!/bin/bash
# deploy.sh - Deploy to Lightsail from local

set -e

# ============================================
# CONFIGURATION
# ============================================
LIGHTSAIL_IP="YOUR_IP_HERE"  # Change this
LIGHTSAIL_USER="ubuntu"
SSH_KEY="~/.ssh/your-key.pem"  # Change this
PROJECT_NAME="trpc-project"
REMOTE_DIR="/home/$LIGHTSAIL_USER/$PROJECT_NAME"

echo "🚀 Starting deployment to Lightsail..."
echo "📍 Server: $LIGHTSAIL_IP"
echo "📁 Remote directory: $REMOTE_DIR"
echo ""

# ============================================
# PRE-FLIGHT CHECKS
# ============================================
echo "🔍 Verifying required files..."

if [ ! -f "Dockerfile" ]; then
    echo "❌ Error: Dockerfile not found"
    exit 1
fi

if [ ! -f "docker-compose.yml" ]; then
    echo "❌ Error: docker-compose.yml not found"
    exit 1
fi

echo "✅ Files verified"
echo ""

# ============================================
# LOCAL BUILD (OPTIONAL - for verification)
# ============================================
read -p "Do you want to run a local build first to verify? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🔨 Building image locally..."
    docker build -t $PROJECT_NAME:latest . || {
        echo "❌ Local build failed"
        exit 1
    }
    echo "✅ Local build successful"
    echo ""
fi

# ============================================
# CREATE REMOTE DIRECTORY
# ============================================
echo "📁 Creating directory on server..."
ssh -i $SSH_KEY $LIGHTSAIL_USER@$LIGHTSAIL_IP "mkdir -p $REMOTE_DIR/nginx"

# ============================================
# TRANSFER FILES
# ============================================
echo "📤 Transferring files to server..."

rsync -avz -e "ssh -i $SSH_KEY" \
    --exclude='node_modules' \
    --exclude='.next' \
    --exclude='.git' \
    --exclude='server/db/*.sqlite' \
    --exclude='server/db/*.sqlite-*' \
    --exclude='data/' \
    --exclude='logs/' \
    --exclude='.env.local' \
    --progress \
    ./ $LIGHTSAIL_USER@$LIGHTSAIL_IP:$REMOTE_DIR/

echo "✅ Files transferred"
echo ""

# ============================================
# DEPLOY ON SERVER
# ============================================
echo "🚀 Executing deployment on server..."

ssh -i $SSH_KEY $LIGHTSAIL_USER@$LIGHTSAIL_IP << 'ENDSSH'
set -e

cd /home/ubuntu/trpc-project

echo "📦 Creating necessary directories..."
mkdir -p data/sqlite
mkdir -p logs
mkdir -p nginx/ssl

echo "🛑 Stopping existing containers..."
docker-compose down 2>/dev/null || true

echo "🧹 Cleaning old images..."
docker image prune -f

echo "🔨 Building new image..."
docker-compose build --no-cache

echo "🚀 Starting containers..."
docker-compose up -d

echo ""
echo "⏳ Waiting for application to be ready..."
sleep 10

echo ""
echo "📊 Container status:"
docker-compose ps

echo ""
echo "🏥 Verifying health check..."
for i in {1..10}; do
    if curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
        echo "✅ Application responding correctly"
        break
    fi
    if [ $i -eq 10 ]; then
        echo "⚠️  Application not responding after 10 attempts"
        echo "📋 Recent logs:"
        docker-compose logs --tail=50 app
    fi
    echo "   Attempt $i/10..."
    sleep 3
done

echo ""
echo "✅ Deployment completed!"

ENDSSH

# ============================================
# FINAL VERIFICATION
# ============================================
echo ""
echo "🎉 Deployment finished successfully!"
echo ""
echo "🌐 Access URLs:"
echo "   - Application: http://$LIGHTSAIL_IP"
echo "   - Health check: http://$LIGHTSAIL_IP/api/health"
echo ""
echo "📝 Useful commands:"
echo "   - View logs: ssh -i $SSH_KEY $LIGHTSAIL_USER@$LIGHTSAIL_IP 'cd $REMOTE_DIR && docker-compose logs -f'"
echo "   - Restart: ssh -i $SSH_KEY $LIGHTSAIL_USER@$LIGHTSAIL_IP 'cd $REMOTE_DIR && docker-compose restart'"
echo "   - Status: ssh -i $SSH_KEY $LIGHTSAIL_USER@$LIGHTSAIL_IP 'cd $REMOTE_DIR && docker-compose ps'"
echo ""
