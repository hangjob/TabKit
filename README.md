# TabKit 演示版

TabKit 是一个中文新标签页工作台。这个仓库提供独立运行的演示版，支持网页、Chrome、Edge 和 Firefox。

![TabKit 桌面预览，包含时钟、搜索、网站快捷方式及三张小组件卡片](screenshots/desktop.png)

## 体验

- **时钟与日期**按设备本地时间更新。
- **搜索**支持 Bing、Google 和百度。按 `/` 聚焦，输入关键词或网址后按回车。
- **快捷方式**可以直接打开 8 个常用网站。
- **今日待办**可以勾选并查看进度，刷新后恢复初始状态。
- **天气与 GitHub 贡献图**展示固定示例数据，不请求位置或账户信息。

演示版采用固定布局，不包含完整版的拖拽排布、数据同步、专注计时和高级小组件实现。

## 本地运行

使用 Node.js 22.12 或更高版本。

```sh
npm ci
npm run dev
```

打开终端显示的网址。运行 `npm run build` 进行类型检查并生成三份产物。只需要网页时，运行 `npm run build:web`。

| 产物 | 使用方式 |
| --- | --- |
| `dist/web` | 在项目根目录运行 `npm run preview`，也可将此目录部署到静态站点。 |
| `dist/chromium` | 在 Chrome 或 Edge 的扩展管理页启用开发者模式，选择「加载已解压的扩展程序」并选中此目录。 |
| `dist/firefox` | 在 Firefox 140 及以上版本打开 `about:debugging#/runtime/this-firefox`，选择「临时载入附加组件」并选中此目录中的 `manifest.json`。 |

扩展加载后，打开新标签页即可使用。Firefox 临时扩展在浏览器重启后需要重新载入。

## 发布检查

生产构建会压缩 JS、CSS 和 HTML，关闭源码映射，并检查静态资源和输出文件。运行 `npm run test:release` 测试检查规则，完整构建后可用 `npm run check:dist` 复查三份产物。新增静态资源时请核对 `scripts/check-release.mjs` 中的允许范围。

发布时只上传所需的单个产物目录。不要对外开放开发服务器或项目根目录。客户端代码仍可被查看，检查只覆盖部分敏感信息，密钥应保留在服务端。

## 数据与资源

页面使用本地字体、图标及壁纸。提交搜索时，关键词会发给所选搜索引擎。直接打开网址或快捷方式会访问对应网站。

字体和图标来自 Inter、Lucide 和 Simple Icons，许可文件见 [public/licenses](public/licenses)。品牌标识归各自权利人所有。

## 提交检查

本仓库通过 `.gitignore` 显式列出可提交文件。新增文件时请先更新清单，再暂存变更并运行 `npm run check:public`。该命令检查暂存区中的文件名和文件模式。提交前还需通过 `git diff --cached` 核对内容。
