# Claude Code Agent Container
# 运行 Claude Code CLI 并提供 HTTP API

FROM node:20-slim

# 安装基础工具
RUN apt-get update && apt-get install -y \
    git \
    curl \
    && rm -rf /var/lib/apt/lists/*

# 安装 Claude Code CLI
RUN npm install -g @anthropic-ai/claude-code

# 创建工作目录
WORKDIR /app

# 创建简单的 HTTP 服务器
RUN echo '{"name":"claude-code-agent","version":"1.0.0","type":"module","dependencies":{"@anthropic-ai/claude-code":"*"}}' > package.json

# 复制服务器代码和启动脚本
COPY server.js .
COPY start.sh .
RUN chmod +x start.sh

# 创建工作空间目录
RUN mkdir -p /workspaces/default

# 环境变量
ENV PORT=3001

EXPOSE 3001

# 使用启动脚本
CMD ["./start.sh"]