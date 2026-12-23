# 构建与部署

## 构建

```bash
pnpm install
pnpm run verify   # 类型检查 + 清理 + Vite 构建 + 静态 HTML 回填
```

产物在 `dist/`，可以直接部署到任何静态托管服务。

## 托管关键点

`dist/` 里同时有 `index.html` 和按路由生成的静态 HTML（例如 `dist/product/ma600d.html`）。
使用 Nginx 或其他静态服务器时，请打开「clean URL + SPA fallback」：
先找真实文件 / `.html`，找不到再回退到 `index.html`。

```nginx
server {
    listen 80;
    server_name example.com;
    root /var/www/company-website/dist;
    index index.html;

    location / {
        try_files $uri $uri.html $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|webp|svg|mp4|pdf|woff2?)$ {
        expires 30d;
        add_header Cache-Control "public, max-age=2592000, immutable";
    }
}
```

> 上线后请用真实 URL 逐个检查 `title`。如果少了 `$uri.html`，所有路由都会拿到
> 首页的 `index.html`，页面内容可能由客户端渲染补上，但预渲染的 SEO 元信息不会生效。

## AI 助手的 API Key

前端只请求同源 `/api-ai/...`，**不要**把 Key 放进 `VITE_` 前缀变量里。
`VITE_` 变量会被 Vite 打包进浏览器 JS。

- 本地开发：`pnpm dev` 读取 `.env.local` 的 `SILICONFLOW_API_KEY`，
  由 `vite.config.ts` 的 dev proxy 注入 `Authorization`。模型用
  `VITE_AI_MODEL` 配置。
- 线上：建议使用 Nginx 反代注入 Key，或用自己的 serverless 函数代理。
  示例：

```nginx
# http 块中：每个 IP 每秒 1 次，突发 5 次
limit_req_zone $binary_remote_addr zone=ai_chat:10m rate=1r/s;

location /api-ai/ {
    include /etc/nginx/siliconflow_key.inc;  # 独立权限 600 的 .inc 文件

    proxy_pass https://api.siliconflow.cn/;
    proxy_ssl_server_name on;
    proxy_set_header Host api.siliconflow.cn;
    proxy_set_header Origin https://api.siliconflow.cn;
    proxy_buffering off;      # SSE 流式输出需要
    proxy_cache off;
    proxy_read_timeout 300s;
    limit_req zone=ai_chat burst=5 nodelay;
    limit_req_status 429;
}
```

`siliconflow_key.inc` 只需写一行（把占位符换成你的 Key）：

```nginx
proxy_set_header Authorization "Bearer sk-你的真实Key";
```

> 不要把这个 `.inc` 文件放到会被 `include /etc/nginx/conf.d/*.conf` 全局加载的位置，
> 否则所有反代都可能意外带上这个 Authorization 头。修改后先 `nginx -t`，
> 再 `systemctl reload nginx`。

## 联系表单接口

`src/pages/ContactPage.tsx` 的提交按钮会向同源 `POST /api/contact` 发送 JSON
（包含联系信息和最多 3 张 Base64 图片，单张限制 5MB）。
**本仓库只包含前端，不包含 `/api/contact` 的服务端实现。**

上线前需要自行提供一个服务端处理接口，例如 serverless function、Node/Express
路由或 Nginx + 后端服务。请在服务端做参数校验、频率限制、图片大小校验、
邮件/工单发送与脱敏日志，不要把邮件 SMTP 密码写进前端。

## 其它

- `prerender-snapshots/` 是构建时回填静态 HTML 用的路由快照，属于本项目的发布素材。
- `public/tools/bdm-display-calculator.html` 是一个独立可运行的单页工具，
  通过 `/insights/tools/bdm-display-calculator` 的 iframe 包装页展示。
- `dist/`、`node_modules/` 和 `.env.local` 已在 `.gitignore` 中，不需要提交。

