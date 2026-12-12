# Salam Desk · Arabic Ebook Store & Sales Desk

面向沙特市场的单人数字书店与销售工作台：

- **公开商城 `/`**：阿语优先（RTL），支持阿语 / 英语 / 中文；分类、搜索、商品详情、中间三页预览、顶部免责声明、右下角支付宝支持入口。
- **销售工作台 `/desk`**：看利雅得时间、选 AI 起草的阿语模板、过发送前闸门、手动复制到 WhatsApp、记录跟进、确认收款。
- **内容**：`F:\3.网盘` 的 510 个 PDF 中，507 个可打开资料全部纳入商城，组成 505 个商品，按 8 个分类呈现；3 个加密文件无法预览，不发布。

## 当前状态

- 代码：本地可运行，`npm run lint / typecheck / test / build` 通过。
- 商城：首页、详情、三页预览灯箱、三语切换、搜索、分类、分页、PWA 离线壳已实现；1440×900 与 390×844 已浏览器验证。
- 内容：全部可打开资料已纳入；宗教/玄学内容用中性分类与免责声明呈现，不写教义解释。
- 支付：商品页显示支付宝个人收款码；买家付款后点「我已完成付款」显示下载。不核对到账、不做付款回调，属于凭自觉下载。
- 交付：付费 PDF 不进仓库、不进 `public`；托管在 AnonDrop，直链写在 `app/src/data/download-links.json`，上传进度见 `docs/04_验证与日志.md` §4。
- 打赏：已接入支付宝收款码 `app/public/donate-alipay.jpg`；首页支持卡、右下角入口、弹窗三处一致。
- 仓库：<https://github.com/142857110823/salam-desk>。
- 线上：<https://142857110823.github.io/salam-desk/>（GitHub Pages，Actions 部署；2026-12-12 已验证 505 个商品、64,052 页、免责声明与支付宝入口）。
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

- 分类 / 套装 / 价格 / 阿语标题 / 打赏配置：改 `content/catalog-curation.json` 与 `app/src/data/store-config.json`。
- 生成：`app/src/data/catalog.json`、`app/public/catalog/<id>/*.webp`。
- `content/catalog-source.json` 是本地扫描清单（含全部路径与错误），已 gitignore，不公开。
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
- 宗教/玄学/术数类内容按 P1 2026-12-12 指令上架，仅作历史与文化资料呈现；是否适合沙特受众由 P1 判断并承担风险。
- 顶部免责声明不可关闭，说明资料仅供研究参考，不构成医疗、法律或宗教建议。

## 文档

- [AGENTS.md](AGENTS.md)：规则约束，任何代理接手先读。
- [项目指南.md](项目指南.md)：项目事实、范围、架构、上下游、拍板结果。
- [docs/05_拍板清单_2026-12-03.md](docs/05_拍板清单_2026-12-03.md)：P1 定稿的拍板清单。
- [docs/04_验证与日志.md](docs/04_验证与日志.md)：进展、验证记录、错误、下一步。

## 技术栈

Vite + React + TypeScript + Tailwind CSS + React Router（HashRouter）+ Dexie（工作台本地数据）+ adhan（本地礼拜时间）+ vite-plugin-pwa（离线壳）。商城是纯静态页面，无后端、无密钥、无第三方追踪；文件交付走站外支付/托管服务。
