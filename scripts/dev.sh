#!/bin/bash
# 开发环境启动脚本

set -e

echo "🚀 Starting Agent Platform (Development)..."

# 检查 .env 文件
if [ ! -f .env ]; then
    echo "⚠️  .env file not found, copying from .env.example"
    cp .env.example .env
    echo "📝 Please edit .env file with your API keys"
fi

# 启动服务
echo "📦 Starting services with Docker Compose..."
docker-compose up -d mysql redis

# 等待 MySQL 就绪
echo "⏳ Waiting for MySQL to be ready..."
until docker-compose exec -T mysql mysqladmin ping -h localhost -u root -p${MYSQL_ROOT_PASSWORD:-agent123} --silent 2>/dev/null; do
    sleep 1
done
echo "✅ MySQL is ready!"

# 启动 Hub（开发模式）
echo "🔧 Starting Hub in development mode..."
cd hub
bun install
bun run dev &

echo ""
echo "✨ Agent Platform is running!"
echo "   - Web Terminal: http://localhost:3000"
echo "   - API: http://localhost:3000/api"
echo "   - Health: http://localhost:3000/health"
echo ""
echo "To start an agent, run:"
echo "  docker-compose --profile claude-code up -d"
echo "  docker-compose --profile open-code up -d"
echo "  docker-compose --profile qoderwork up -d"