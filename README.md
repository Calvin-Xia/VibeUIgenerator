# VibeUI Generator

在浏览器里调整按钮、卡片、输入框、徽章、头像和复选框的样式。选好方案后可以复制代码、下载项目文件，或把预览存成 PNG。

## 开始使用

在项目根目录用 Node.js 20 和 npm 运行下面的命令。打开 [本地编辑器](http://localhost:3000)。

```bash
npm ci
npm run dev
```

- 在 **Presets → Built In** 选择 12 套原始主题之一。搜索框支持名称、描述和标签。
- 在 **Presets → Mix** 独立挑选配色、材质、形状和密度。右侧样例会随选择变化，点 **Apply mix** 才会替换当前方案。**Shuffle** 只更新候选方案。12 × 12 × 4 × 3 共 1,728 种组合，未选方案不会批量写入本地存储。
- 在 **Inspector** 细调参数。方向键逐步调节滑块，按住 Shift 每次移动十步。在 **Animation** 拖动曲线控制点或选择常用缓动函数。
- 在预览区切换六种组件，或点 **Full kit** 在同一张画布上查看和导出整套组件。**Responsive** 提供四种设备尺寸和横竖切换。**Export PNG** 以两倍像素尺寸保存当前画布。
- 使用 Ctrl / Cmd + Z 撤销，Ctrl / Cmd + Shift + Z 重做。连续调整同一参数时，间隔不超过 600 毫秒的修改会合并成一步。
- 窄屏使用 **Inspector**、**Preview**、**Presets** 和 **Code** 四个页签。顶部菜单保留随机化、分享和导出。

## 保存、导入与分享

**Save** 将当前设计保存到本机浏览器。心形按钮可收藏内置或自定义方案。预设面板上方可导出、导入或分享自定义预设集合。导入也接受单个 `vibe-tokens.json`。顶部 **Share** 分享当前设计，链接包含压缩后的设计参数。集合太大时建议直接传递 JSON 文件。

**Accessibility** 检查主题文字色与背景色。半透明材质、实际底图和交互状态的可读性需要在目标界面另行确认。

## 文件导出

点击 **Export**，选择组件和格式。预览、复制、下载使用同一份代码。**All 10 formats** 下载当前组件的十个文件。**All components** 下载 25 个文件，共享文件只打包一次。

| 文件 | 用途 |
| --- | --- |
| React、Vue、HTML | 每种组件一份 TSX、Vue 单文件组件及 HTML 片段 |
| CSS、Tailwind | CSS 变量和 Tailwind 主题配置 |
| JSON | 可重新导入的完整设计参数 |
| Figma、Style Dictionary | 两种设计令牌文件 |
| Styled Components、Emotion | 主题和按钮样例，使用前在目标项目安装对应依赖 |

## 代码入口与验证

| 位置 | 职责 |
| --- | --- |
| [lib/types](lib/types) | 参数类型和默认值 |
| [lib/store](lib/store) | 状态更新、撤销重做、持久化和旧数据迁移 |
| [lib/presets](lib/presets) | 内置主题与混搭规则 |
| [lib/generator](lib/generator) | 样式计算、颜色处理、输入校验、分享编码和导出 |
| [components](components) | 编辑、预览、预设和代码面板 |

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

应用使用 Next.js 15 App Router、React、TypeScript、Zustand 和 Tailwind CSS。编辑时立即更新状态，视觉控件按浏览器帧刷新。普通参数更新最多每 200 毫秒写一次主存储，页面隐藏时提交待写入内容。预设库变更立即保存。导出面板、Shiki 高亮和 PNG 工具按需加载。

Cloudflare Workers 直接托管静态页面。`npm run cf:build` 生成 `.output/`，`npm run cf:preview` 用于预览。发布流程见 [部署指南](DEPLOYMENT_CLOUDFLARE.md)。

## 性能复测

[审视与实测记录](PERFORMANCE.md) 说明基线、计时范围和局限。可选脚本 [measure-edits.mjs](scripts/measure-edits.mjs) 使用本机 Edge 和 Playwright，在独立浏览器上下文中运行，不读取日常浏览器资料。先启动本地生产构建，再执行 `node scripts/measure-edits.mjs`。默认端口为 3000。若 Playwright 装在项目外，将 `PLAYWRIGHT_PATH` 指向其模块目录，端口可用 `PORT` 指定。

## 贡献指南

欢迎社区开发者为 VibeUI Generator 贡献代码和想法。在开始贡献之前，请阅读以下指南以确保贡献过程顺利。

### 提交 Issue

发现 bug 或有功能建议时，请先搜索是否已有相关的 Issue，避免重复提交。提交新 Issue 时，请详细描述问题或建议，包括复现步骤、预期行为和实际结果。如果是 bug 报告，请提供操作系统、浏览器版本等环境信息。

### 提交 Pull Request

1. Fork 仓库并克隆到本地
2. 创建新分支进行开发，分支命名遵循 feature/xxx 或 fix/xxx 格式
3. 确保代码符合项目的编码规范（ESLint + Prettier），并在提交前运行 `npm run lint` 与 `npm run typecheck`
4. 添加必要的测试和文档
5. 提交时使用清晰的 Commit Message
6. 推送分支并创建 Pull Request

### 开发规范

代码风格遵循 ESLint 和 Prettier 配置，提交前请运行 `npm run lint` 和 `npm run typecheck`。组件采用函数式组件和 Hooks 模式编写。样式类名使用 TailwindCSS 的原子化类。提交信息使用英文，遵循 Conventional Commits 格式。

## 许可证

本项目采用 MIT 许可证开源，您可以自由使用、修改和分发本项目的代码，但需要保留原始的版权声明和许可证文本。

## 致谢

感谢以下开源项目和社区的贡献：

- Next.js 团队提供优秀的 React 框架
- Tailwind Labs 提供高效的 CSS 框架
- Shiki 团队提供高质量的代码高亮方案
- Radix UI 提供无样式的可访问组件原语
- 所有提交 Issue 和 Pull Request 的社区贡献者
