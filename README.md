# Salam Desk · Arabic Ebook Store & Sales Desk

面向沙特市场的单人数字书店与销售工作台：

- **公开商城 `/`**：阿语优先（RTL），支持阿语 / 英语 / 中文；分类、搜索、商品详情、中间三页预览、打赏二维码占位。
- **销售工作台 `/desk`**：看利雅得时间、选 AI 起草的阿语模板、过发送前闸门、手动复制到 WhatsApp、记录跟进、确认收款。
- **内容**：`F:\3.网盘` 的 462 个 PDF 中，只发布 18 个非宗教商品（16 个单本 + 2 个套装）；玄学、宗教、符箓、命理、药酒类不发布。

## 当前状态

- 代码：本地可运行，`npm run lint / typecheck / test / build` 通过。
- 商城：首页、详情、三页预览灯箱、三语切换、搜索、分类、PWA 离线壳已实现；1440×900 与 390×844 已浏览器验证。
- 内容：只含非宗教内容；公开 JSON 与 `public` 不含被排除条目。
- 支付：通道未定；`checkoutUrl` 为空时购买按钮显示「الدفع قيد التجهيز」，不接真实支付。
- 交付：付费 PDF 不进仓库、不进 `public`；交付方式见 `项目指南.md` §8.7。
- 打赏：先用占位图 `app/public/donate-qr-placeholder.svg`，拿到真实收款码后替换。
- 仓库：<https://github.com/142857110823/salam-desk>。
- 线上：<https://142857110823.github.io/salam-desk/>（GitHub Pages，Actions 部署）。
- 部署：`.github/workflows/deploy.yml` 会在推送 `main` 后执行检查并部署 GitHub Pages。

## 中间三页预览规则

每本电子商品预览中间三页，页码为 1-based：

| 总页数 | 预览页 |
|---|---|
| 87 | 43 / 44 / 45 |
| 88 | 44 / 45 / 46 |
| 89 | 44 / 45 / 46 |

实现见 `scripts/build_catalog.py` 的 `middle_pages()`；已用 87/88/89 页样本实测。

## 重建商品目录与预览

需要 Python 3、PyMuPDF、Pillow：

```bash
python scripts/build_catalog.py --root "F:\3.网盘" --fresh --force
```

- 上架 / 排除 / 套装 / 价格 / 阿语标题：只改 `content/catalog-curation.json`。
- 生成：`app/src/data/catalog.json`、`app/public/catalog/<id>/*.webp`。
- `content/catalog-source.json` 是本地清单（含被排除项的路径），已 gitignore，不公开。
- 脚本不会复制或移动 PDF。

## 本地运行

```bash
cd app
npm install
npm run dev
```

打开终端提示的地址：`/` 是商城，`/desk` 是工作台。

## 检查

```bash
cd app
npm run lint
npm run typecheck
npm run test
npm run build
```

## 部署到 GitHub Pages

1. 仓库：`142857110823/salam-desk`（公开）。
2. `Settings → Pages → Build and deployment → Source` 选择 **GitHub Actions**。
3. 推送 `main` 后，工作流会执行 lint、typecheck、test、build 并部署。
4. 部署完成后地址为 `https://142857110823.github.io/salam-desk/`。

因为使用 `HashRouter` + 相对 `base`，刷新子页面不会 404，也不依赖仓库名。

## 内容边界

- 不自动发送 WhatsApp：只复制文本 + `wa.me` 深链，由人手动粘贴。
- 不把付费 PDF、密钥、客户数据放进仓库或 `public`。
- 不声称阿语已审核：模板与产品文案统一标注「AI 起草」，发送前由 P1 自行核对。
- 客户手机号可选，默认只存本机 IndexedDB；导出 JSON 含个人数据，不要上传公开网盘。
- 已发布图书是中文原版扫描件，不是阿语译本；商城已明确标注。

## 文档

- [AGENTS.md](AGENTS.md)：规则约束，任何代理接手先读。
- [项目指南.md](项目指南.md)：项目事实、范围、架构、上下游、拍板结果。
- [docs/05_拍板清单_2026-12-03.md](docs/05_拍板清单_2026-12-03.md)：P1 定稿的拍板清单。
- [docs/04_验证与日志.md](docs/04_验证与日志.md)：进展、验证记录、错误、下一步。

## 技术栈

Vite + React + TypeScript + Tailwind CSS + React Router（HashRouter）+ Dexie（工作台本地数据）+ adhan（本地礼拜时间）+ vite-plugin-pwa（离线壳）。商城是纯静态页面，无后端、无密钥、无第三方追踪；文件交付走站外支付/托管服务。
