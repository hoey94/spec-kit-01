# Debian 服务器部署文档

本文档说明如何将本项目部署到 Debian 服务器。项目为纯前端静态站点，无后端运行时，
最终产物是 `dist/` 目录，由 Nginx 直接对外提供。

## 一、环境与前提

- 操作系统：Debian 12 或 Debian 13
- 运行时：Node.js 22 LTS（校验与构建需要）
- Web 服务：Nginx
- 已解析到服务器的域名，例如 `your-domain.com`
- 服务器具备 `sudo` 权限

## 二、安装依赖

```bash
sudo apt update
sudo apt install -y curl nginx

curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

node -v
npm -v
sudo ufw allow 'Nginx Full'
```

## 三、放置项目代码

```bash
sudo mkdir -p /var/www/enterprise-website
sudo chown -R "$USER":"$USER" /var/www/enterprise-website
```

将本项目放到该目录。若已初始化 Git 仓库，可执行：

```bash
git clone <仓库地址> /var/www/enterprise-website
```

否则从本地同步（在开发环境执行）：

```bash
rsync -av \
  --exclude node_modules \
  --exclude dist \
  --exclude .env \
  ./ user@your-domain.com:/var/www/enterprise-website/
```

## 四、配置站点与环境变量

### 1. 修改站点地址

编辑 `astro.config.mjs`，将 `site` 改为正式域名：

```js
site: 'https://your-domain.com',
```

该值会影响页面中的 canonical 链接与 `sitemap-index.xml`。

### 2. 配置环境变量

```bash
cd /var/www/enterprise-website
cp .env.example .env
nano .env
```

填写以下变量：

```text
PUBLIC_FORMSPREE_ENDPOINT=https://formspree.io/f/your-form-id
PUBLIC_ANALYTICS_ID=your-domain.com
```

注意：以 `PUBLIC_` 开头的变量会在构建时写入静态产物，禁止存放密钥或私密信息。
修改环境变量后必须重新构建才能生效。

## 五、构建产物

```bash
cd /var/www/enterprise-website
npm ci
npm run check
npm run build
test -f dist/index.html && echo '构建成功'
```

使用发布目录与软链接便于回滚：

```bash
sudo mkdir -p /var/www/enterprise-website/releases
RELEASE=$(date +%Y%m%d-%H%M%S)
sudo cp -a dist /var/www/enterprise-website/releases/$RELEASE
sudo ln -sfn /var/www/enterprise-website/releases/$RELEASE /var/www/enterprise-website/current
```

## 六、配置 Nginx

创建站点配置：

```bash
sudo nano /etc/nginx/sites-available/enterprise-website
```

写入以下内容（替换域名）：

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    root /var/www/enterprise-website/current;
    index index.html;

    location / {
        try_files $uri $uri.html $uri/ =404;
    }

    location ~* \.(?:js|css|svg|png|jpg|jpeg|webp|ico|woff2)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }

    location = /robots.txt { access_log off; }
    location = /sitemap-index.xml { access_log off; }
}
```

启用配置并重载：

```bash
sudo ln -sfn /etc/nginx/sites-available/enterprise-website /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 七、配置 HTTPS

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
sudo certbot renew --dry-run
```

证书到期会自动续期。配置完成后，Nginx 配置会由 Certbot 更新为监听 443 端口。

## 八、部署验证

```bash
curl -I https://your-domain.com/
curl -I https://your-domain.com/sitemap-index.xml
curl -I https://your-domain.com/contact/
curl -I https://your-domain.com/capabilities/
```

同时在浏览器检查：

- 首页首屏、导航与行动入口正常显示
- 能力页、场景页与案例页的子页面可以直接打开
- 咨询表单能提交成功，并在外部表单服务中收到线索
- 页面源码中的标题、描述与分享图地址使用正式域名

## 九、更新与回滚

### 更新流程

```bash
cd /var/www/enterprise-website
git pull
npm ci
npm run check
npm run build

RELEASE=$(date +%Y%m%d-%H%M%S)
sudo cp -a dist /var/www/enterprise-website/releases/$RELEASE
sudo ln -sfn /var/www/enterprise-website/releases/$RELEASE /var/www/enterprise-website/current
sudo systemctl reload nginx
```

清理 30 天前的旧版本：

```bash
sudo find /var/www/enterprise-website/releases -maxdepth 1 -type d -mtime +30 -exec rm -rf {} +
```

### 回滚流程

先列出可用版本，再将软链接指回上一个版本：

```bash
ls -1 /var/www/enterprise-website/releases
sudo ln -sfn /var/www/enterprise-website/releases/<上一版本目录名> /var/www/enterprise-website/current
sudo systemctl reload nginx
```

## 十、常见问题

- **子页面出现 404**：检查 Nginx 的 `try_files` 是否包含 `$uri/` 与 `index.html`。
- **修改 `.env` 后没有变化**：`PUBLIC_` 变量在构建期注入，必须重新执行 `npm run build`。
- **表单提交失败**：确认已配置 `PUBLIC_FORMSPREE_ENDPOINT`，且外部表单服务可用。
- **页面样式丢失**：确认 `dist/_astro/` 已随产物一起部署，且 Nginx 对静态资源未做拦截。
- **访问出现 403**：确认 `www-data` 用户对 `/var/www/enterprise-website/current` 具备读取权限。
- **`/admin/` 内容后台不可访问**：当前构建未把仓库根目录的 `admin/` 输出到 `dist/`。
  如需启用，请将 `admin/` 放到 `public/admin/` 后重新构建，或手动复制到
  `dist/admin/`，并在托管平台完成 Git 认证配置。

## 十一、运维建议

- 不要将 `.env`、`node_modules/` 或仓库元数据暴露到 Web 根目录。
- 定期执行 `npm audit` 并更新依赖版本。
- 备份 `.env` 与 `releases/` 目录；配置变更后再创建新版本。
- 每次更新后执行本文件的部署验证清单。
