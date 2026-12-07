#!/bin/sh
# 启动脚本 - 自动配置 Claude Code

# 创建配置目录
mkdir -p /root/.claude/backups

# 创建配置文件
cat > /root/.claude.json << EOF
{
  "apiKey": "${ANTHROPIC_API_KEY}",
  "baseUrl": "${ANTHROPIC_BASE_URL}",
  "defaultModel": "${ANTHROPIC_MODEL:-glm-5}"
}
EOF

echo "Claude config created:"
cat /root/.claude.json

# 启动服务器
exec node server.js