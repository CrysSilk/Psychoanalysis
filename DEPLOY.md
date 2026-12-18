# 部署说明

在已安装 Docker 的目标电脑上，进入项目根目录后执行：

```bash
# 1. 构建并启动
docker compose up -d --build
```

访问 `http://localhost:8080`；停止服务：

```bash
docker compose down
```

如 8080 端口被占用，请修改 `docker-compose.yml` 中 `web.ports` 的 `"${WEB_PORT:-8080}:80"`，例如改为 `"8081:80"`，然后重新执行第一步。
