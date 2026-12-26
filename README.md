<!-- spell-checker: disable -->

<div align="center">
  <h1>🎧 Japanese ASMR — Material 3 Expressive</h1>
</div>
<br>
<div align="center">

「 遵循 Google Material 3 Expressive (MD3E) 规范的 Japanese ASMR 主题与交互增强脚本 」

</div>

[🖼️ 预览](#预览)

[📦 安装](#安装)

[⚙ 设置](#设置)

[📚 功能](#功能)

[⌨ 快捷键](#快捷键)

[👻 兼容性](#兼容性)

[🐛 版本历史](#版本历史)

[🔒 隐私声明](#隐私声明)

[📄 开源许可](#开源许可)

# 预览

<div align="center">
  <img src="https://cdn.jsdelivr.net/gh/Jenision/japaneseasmr-md3e@main/assets/preview.png" alt="Japanese ASMR MD3E 预览图" width="100%" />
</div>

# 安装
需要浏览器装有 [Tampermonkey](https://tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/) 插件，下方表格中挑一个链接安装。

**注意事项**
- **⚠ 使用 GitHub 源直接安装或更新可能需要良好的网络环境。**
- 脚本默认使用 `@run-at document-start` 注入全色板基础变量与早期样式，浮层与导航壳运行于 Shadow DOM 以隔离原站样式干扰，正文样式按页面路由按需注入。
- 作品详情页开启「封面动态取色（Dynamic）」时，会通过 `@connect` 白名单（`weeabo0.xyz` 等封面域名）进行本地采样并缓存结果；若个别封面图床跨域读取受限，会自动回退至稳定派生色调。
- 默认会在列表中隐藏广告占位与空白网格单元，可在设置面板中随时调整。

| 正式版 (jsDelivr 源) | 正式版 (GitHub 源) |
| --- | --- |
| [安装](https://cdn.jsdelivr.net/gh/Jenision/japaneseasmr-md3e@main/dist/japaneseasmr-md3e.user.js) | [安装](https://raw.githubusercontent.com/Jenision/japaneseasmr-md3e/main/dist/japaneseasmr-md3e.user.js) |

# 设置
脚本启用后，可以通过以下任意方式打开 **MD3E 主题设置面板**：
- 点击页面顶部应用栏（Top App Bar）右侧的 **调色盘图标** 或 **深浅色切换图标**。
- 点击页面右下角的 **悬浮操作按钮（FAB）** 展开快捷菜单。
- 点击浏览器扩展栏中 Tampermonkey / Violentmonkey 图标，选择脚本菜单中的设置入口。

设置面板顶部采用分段按钮将配色作用域划分为 **「总体页面」** 与 **「作品详情页」** 两个独立标签页：
- **总体页面**：作用于首页、分类归档、社团、声优（CV）、标签与按月归档等页面，支持「跟随系统 / 浅色 / 深色」模式及 **樱红 (Sakura)**、**暮紫 (Lavender)**、**抹茶 (Matcha)**、**深海 (Cobalt)** 4 套主题色板。
- **作品详情页**：可独立开关「启用详情页独立配色」，默认跟随系统深浅色并开启 **封面动态取色（Dynamic）**；顶栏与右下角 FAB 的快捷深浅色按钮会自动作用于当前所在页面类型。
- **浏览偏好**：支持切换卡片视图密度（舒适 / 紧凑 / 列表）、隐藏广告占位与点击章节自动播放等选项。

# 功能

## 1. MD3E 全局导航与视觉体系
- **顶部应用栏与抽屉导航**：内置快速搜索框（支持 `/` 快捷键与最近搜索历史）、点击触发式「分级 / 排序 / 标签与 CV」下拉菜单，以及移动端适配侧边抽屉。
- **动效与交互规范**：引入 MD3E Spring 物理弹性曲线、涟漪反馈（Ripple）、形状变形（Shape Morphing）以及连接式分段按钮组。
- **零闪烁加载**：在 `document-start` 阶段根据本地已保存的色板与模式预注入关键 CSS 变量，消除页面切换时原站暗色主题的瞬间闪现（FOUC）。

## 2. 首页与分类 / 分级归档页
- **三段式顶部工具栏**：
  - **分区范围**：`全部` / `NSFW / R18` / `SFW / 全年齢` / `R-15`。
  - **独立索引跳转**：`CV 声优` / `社团` / `标签`（带图标与外跳标识）。
  - **视图密度切换**：舒适网格 / 紧凑网格 / 列表视图。
- **一致的双层筛选逻辑**：无论处于 `全部` 还是 `NSFW / SFW / R-15` 分区，下方上下文栏均提供统一的排序子选项（`最新` / `近期热门` / `本周热门` / `本月热门` / `年度热门` / `总榜热门` / `随机`）。
- **MD3E 作品卡片**：统一 4:3 封面比例、分级色调角标、一键复制 RJ 号芯片、社团与 CV 胶囊标签，并在浅色/深色模式下保持高对比度文本。

## 3. 社团 / CV / 标签与按月归档页
- **索引页重构（`/circles/`、`/cv/`、`/tags/`）**：彻底替换原站 jQuery UI 折叠面板与选项卡样式，升级为 MD3E 分类卡片与标签芯片墙。
- **Tags 标签页增强**：完整解析 12 类标签分组及英文/假名索引并去重合并，支持「按分类 / 平铺」切换、实时关键字筛选、分类快速芯片以及 `+`/`-` 搜索语法提示。
- **按月归档重构（Monthly Archives）**：将页面底部按月归档列表重构为高对比度中文月份网格卡片（如 `2026年11月` + 作品数量徽章）。
- **分批高性能渲染**：平铺模式下初始渲染前 240 项，支持「加载更多」或「显示全部」，数千条索引数据保持流畅。

## 4. 作品详情页、音声播放器与评论区
- **作品信息 Hero 卡片**：高对比度日期徽章、一键复制 RJ 号、DLsite 详情直达链接、社团与 CV 胶囊标签。
- **非破坏式增强播放器**：完整保留原站 `Player 1 (Plyr)`、`Player 2` 与 `Download` 功能及章节列表，新增 `-30s / -10s / 播放暂停 / +10s / +30s` 步进控制、倍速切换、睡眠定时、A-B 片段循环、当前章节高亮与动态均衡器、播放进度断点记忆以及悬浮迷你播放器。
- **相关推荐与高对比度评论区**：修复原站右侧「More Like This」推荐栏与底部 `#ilovewp-comments` 评论区在浅色模式下的白字对比度问题，统一评论卡片、时间徽章、回复胶囊与输入框样式。
- **作品简介灯箱与标签折叠**：支持简介大图点击放大灯箱浏览，以及超长标签列表自动折叠/展开。

# 快捷键

| 按键 | 功能 |
| :--- | :--- |
| `/` | 聚焦顶部搜索框 |
| `Space` | 播放 / 暂停（作品详情页） |
| `←` / `→` | 快退 / 快进 10 秒 |
| `[` / `]` | 上一章节 / 下一章节 |
| `M` | 静音切换 |
| `Esc` | 关闭抽屉、设置面板、下拉菜单或图片灯箱 |

# 兼容性

## 脚本管理器

### [Tampermonkey](https://tampermonkey.net/) / [Violentmonkey](https://violentmonkey.github.io/)
兼容，推荐使用最新版 **Tampermonkey 5.0+**。
- Chrome / Edge 使用 Tampermonkey 5.x (MV3) 时，如需彻底消除页面跳转瞬间的原站闪烁，建议在篡改猴「设置 → 高级配置 → 内容脚本 API」中切换为 **`UserScripts API 动态 (UserScripts API Dynamic)`**（Firefox 与 Violentmonkey 默认支持同步即时注入，无需额外配置）。

### [Greasemonkey](https://www.greasespot.net/) / [AdGuard](https://adguard.com/)
未针对性测试，不保证兼容全部 `GM_*` 存储与跨域取色接口。

## 浏览器
- **桌面端**：支持**最新版** Chrome、Microsoft Edge 与 Firefox。
- **移动端**：支持移动端浏览器视图（Android Firefox / Edge / Kiwi / Lemur、iOS Safari 搭配 Userscripts / Stay 等支持 `GM_*` 或标准用户脚本的浏览器），自适应竖屏窄屏、刘海屏安全区与触控手势。

# 版本历史

当前项目处于 **`v1.0.0` 正式发布前的模块化重构与测试阶段**（当前开发版本号冻结为 `1.0.0-dev`），所有功能优化与问题修复在 `dev` 分支迭代，待完整验收通过后统一合并至 `main` 并发布首个正式版 `v1.0.0`。

## 开发与发版规范
- **构建与测试**：修改 `src/` 源码后运行 `npm install && npm run build` 生成 `dist/japaneseasmr-md3e.user.js`，运行 `npm test` 执行单元测试。
- **分支策略**：日常开发与 Bug 修复均在 `dev` 分支进行；`main` 仅在确认稳定发版时合并更新。
- **版本号冻结**：开发期间保持 `1.0.0-dev` 不变，不递增版本号、不写入版本历史；仅在正式发版时统一更新版本号与变更日志并打 Tag。

# 隐私声明
本脚本所有配置项、最近搜索记录及播放进度均仅保存在浏览器本地（`GM_setValue` / `localStorage`），不会向任何第三方服务器收集、上传或统计用户数据。

# 开源许可
本项目基于 MIT 协议开源，详见仓库根目录或脚本头部声明。

# 致谢
- 视觉与交互设计参考：[Material 3 Expressive](https://m3.material.io/)
- 图标风格参考：[Material Symbols Rounded](https://fonts.google.com/icons)
- README 排版结构参考：[Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved)

----

**喜欢的话就点个⭐Star 吧(°∀°)ﾉ**
