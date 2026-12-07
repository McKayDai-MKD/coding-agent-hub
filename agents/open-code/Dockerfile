# Open Code Agent Container
# 运行 Open Code CLI 并提供 HTTP API

FROM node:20-slim

# 安装基础工具
RUN apt-get update && apt-get install -y \
    git \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 复制服务器代码
COPY server.js .

# 创建工作空间目录
RUN mkdir -p /workspaces/default

# 环境变量
ENV PORT=3002

EXPOSE 3002

CMD ["node", "server.js"]