# 发布 VibeUI Generator 到 Cloudflare Workers

编辑、保存和生成文件都在浏览器中完成。Worker `vibeui-generator` 使用 Workers Static Assets 直接托管页面。发布不需要 Next.js 服务进程或 OpenNext。保留相同域名即可沿用用户浏览器中的本地方案和带查询参数的分享链接。

## 准备

使用 Node.js 22 或 24 和 npm。在项目根目录安装锁文件指定的依赖，确认 Wrangler 登录的是目标账户。首次使用时运行 `npx wrangler login`。

```sh
npm ci
npx wrangler whoami
npm run typecheck
npm run lint
npm test
```

## 构建和预览

```sh
npm run cf:build
npx wrangler deploy --dry-run
npx wrangler dev
```

`npm run cf:build` 启用 Next.js 静态导出，生成 `.output/index.html` 和 `.output/_next/`。`wrangler.toml` 只发布这个目录。`npm run cf:preview` 合并构建和本地预览两步。日常的 `npm run build` 与 `npm start` 仍用于本地 Next.js 服务。

在预览地址打开编辑器，调整字号，应用混搭方案，测试分享链接并下载整套 ZIP。若以后引入服务端接口、请求级渲染或中间件，需重新评估静态部署方式。

## 发布与回退

发布前用 `npx wrangler deployments list` 记录线上版本。运行 `npm run cf:deploy` 重新构建并发布。若已在同一工作区验证本次静态构建且源码没有变化，可直接执行 `npx wrangler deploy`。

核对 Wrangler 输出中的访问地址和版本 ID。在新浏览器上下文验证首页、混搭、分享链接与导出功能。若需回退，在 Cloudflare 控制台打开该 Worker 的 Deployments，选择发布前记录的版本并执行回滚。
