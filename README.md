<div align="center"><a name="readme-top"></a>

# [🎧 Japanese ASMR — Material 3 Expressive][github-project-link]

> 遵循 Google Material 3 Expressive (MD3E) 规范的 Japanese ASMR 主题与交互增强脚本

**简体中文** · [发行版][github-releases-link] · [反馈问题][github-issues-link] · [开源许可](./LICENSE)

<!-- SHIELD GROUP -->

[![GitHub release][github-release-shield]][github-releases-link]
[![GitHub stars][github-stars-shield]][github-stars-link]
[![GitHub forks][github-forks-shield]][github-forks-link]
[![GitHub issues][github-issues-shield]][github-issues-link]
[![license MIT][github-license-shield]][github-license-link]

</div>

<details>
<summary><kbd>目录树</kbd></summary>

#### TOC
- [🌟 功能特性](#-功能特性)
- [🌐 兼容环境](#-兼容环境)
- [💻 安装指南](#-安装指南)
- [⚙️ 设置与快捷键](#-设置与快捷键)
- [🔧 本地开发与构建](#-本地开发与构建)
- [🔄 更新日志](#-更新日志)
- [🔒 隐私声明](#-隐私声明)
- [🤝 参与贡献](#-参与贡献)
- [🖼️ 效果预览](#-效果预览)
- [🙏 特别鸣谢](#-特别鸣谢)
- [📈 项目统计](#-项目统计)
</details>

## 🌟 功能特性

- [x] **MD3E 全局导航与视觉体系**
  - 顶部应用栏与抽屉导航：内置快速搜索框（支持 `/` 快捷键与最近搜索历史）、点击触发式「分级 / 排序 / 标签与 CV」下拉菜单及移动端适配侧边抽屉。
  - 动效与交互规范：引入 MD3E Spring 物理弹性曲线、涟漪反馈（Ripple）、形状变形（Shape Morphing）、连接式分段按钮组与完整 `:focus-visible` 键盘焦点环。
  - 零闪烁加载：在 `document-start` 阶段按本地配置预注入关键 CSS 变量并屏蔽原站旧样式冲突，浮层与导航壳运行于 Shadow DOM 隔离干扰，消除 FOUC。
- [x] **首页与分类 / 分级归档页重构**
  - 三段式顶部工具栏：支持分区范围（`全部` / `NSFW / R18` / `SFW / 全年齢` / `R-15`）、独立索引跳转（`CV 声优` / `社团` / `标签`）及视图密度切换（舒适网格 / 紧凑网格 / 列表视图）。
  - 一致的双层筛选逻辑：首页与各分区提供统一排序子选项（`最新` / `近期热门` / `本周热门` / `本月热门` / `半年热门` / `年度热门` / `总榜热门` / `随机`）。
  - MD3E 作品卡片：统一 4:3 封面比例（原生链接支持中键 / `Ctrl/⌘` 新标签页打开）、分级色调角标、一键复制 RJ 号芯片、社团与 CV 胶囊标签，并在浅色/深色模式下保持高对比度文本。
- [x] **社团 / CV / 标签与按月归档页重构**
  - 索引页重构（`/circles/`、`/cv/`、`/tags/`）：替换原站 jQuery UI 折叠面板与选项卡，升级为 MD3E 分类卡片与标签芯片墙。
  - Tags 标签页增强：完整解析 12 类标签分组及英文/假名索引并去重合并，支持「按分类 / 平铺」切换、实时关键字筛选、分类快速芯片及 `+`/`-` 搜索语法提示。
  - 按月归档与分批渲染：按月归档与 `/extended-search/` 排行页重构为高对比度中文月份网格卡片；平铺模式初始渲染前 240 项，支持「加载更多」或「显示全部」。
- [x] **作品详情页、音声播放器与评论区增强**
  - 作品信息 Hero 卡片：高对比度日期徽章、一键复制 RJ/BJ/VJ 号、DLsite 对应分区详情直达链接、社团与 CV 胶囊标签，支持封面动态取色（Dynamic）。
  - 非破坏式增强播放器：保留原站 `Player 1 (Plyr)`、`Player 2`、旧版 `#selectSource` 与 `Download` 及章节列表，新增 `-30s / -10s / 播放暂停 / +10s / +30s` 步进控制、倍速双向同步、睡眠定时、A-B 片段循环、章节高亮与动态均衡器、断点记忆（播完自动清理）及悬浮迷你播放器。
  - 相关推荐、高对比度评论区与灯箱：修复浅色模式下推荐栏与 `#ilovewp-comments` 对比度问题，支持简介大图灯箱浏览与超长标签折叠。

## 🌐 兼容环境

浏览器类型 | 支持的脚本管理器
:---: | :---:
Chrome / Edge（Chromium 内核） | [Tampermonkey][Tampermonkey]（推荐 5.0+）, [Violentmonkey][Violentmonkey], [ScriptCat][ScriptCat]
Firefox（Gecko 内核） | [Tampermonkey][Tampermonkey], [Violentmonkey][Violentmonkey]
移动端（Android Firefox / Edge / Kiwi / Lemur） | [Tampermonkey][Tampermonkey], [Violentmonkey][Violentmonkey]
移动端（Android Chrome · Root / LSPatch） | [ChromeXt][ChromeXt]
iOS Safari | [Stay][Stay], [Userscripts][Userscripts]

> [!TIP]
> Chrome / Edge 使用 Tampermonkey 5.x (MV3) 时，如需彻底消除页面跳转瞬间的原站闪烁，建议在篡改猴「设置 → 高级配置 → 内容脚本 API」中切换为 **`UserScripts API 动态 (UserScripts API Dynamic)`**（Firefox 与 Violentmonkey 默认支持同步即时注入，无需额外配置）。

> [!NOTE]
> `Greasemonkey` 与 `AdGuard` 未针对性测试，不保证兼容全部 `GM_*` 存储与跨域取色接口。

## 💻 安装指南

1. 安装用户脚本管理器：
   - 推荐：[Tampermonkey][Tampermonkey]、[Violentmonkey][Violentmonkey] 或 [ScriptCat][ScriptCat]
1. **基于 Chrome / Chromium 内核浏览器：**
   1. 务必开启“扩展程序”管理中的 **“开发者模式”**
   1. 务必开启“扩展程序”管理中脚本管理器扩展的 **“允许运行用户脚本”**
   1. 具体可参考 [Tampermonkey 官方指引](https://www.tampermonkey.net/faq.php#Q209)
1. 选择安装源一键安装脚本：

| 版本分支 | jsDelivr 镜像源（国内推荐） | GitHub 源 | 说明 |
| :--- | :---: | :---: | :--- |
| **正式版（`main`）** | [安装 `v1.0.0`][main-jsdelivr] | [安装 `v1.0.0`][main-github] | 经过完整验收与自动化测试，推荐日常使用 |
| **开发版（`dev`）** | [预览 `dev`][dev-jsdelivr] | [预览 `dev`][dev-github] | 包含最新实验性改进与问题修复，适合尝鲜测试 |

1. 刷新 Japanese ASMR 页面后，脚本即可生效。
1. 必要时，重启浏览器或硬刷新（`Ctrl/⌘ + Shift + R`）。

> [!NOTE]
> **版本与迁移说明**：
> - 🛡️ **正式版（`main`）**：支持脚本管理器自动检查更新（`@updateURL` / `@downloadURL` 指向 `main` 分支产物）。
> - 📦 **从旧版根目录路径升级**：早期版本脚本产物曾位于仓库根目录 `japaneseasmr-md3e.user.js`，`v1.0.0` 起已统一归档至 `dist/japaneseasmr-md3e.user.js`；若此前通过旧链接安装，点击上方 `v1.0.0` 安装链接即可无损覆盖升级并保留全部本地设置。
> - 🎨 作品详情页开启「封面动态取色（Dynamic）」时，会通过 `@connect` 白名单（`weeabo0.xyz` 等封面域名）进行本地采样并缓存结果；若个别封面图床跨域受限，会自动回退至稳定派生色调。

## ⚙️ 设置与快捷键

### 打开设置面板

脚本启用后，可通过以下任意方式打开 **MD3E 主题设置面板**：

1. 点击页面顶部应用栏（Top App Bar）右侧的 **调色盘图标** 或 **深浅色切换图标**。
1. 点击页面右下角的 **悬浮操作按钮（FAB）** 展开快捷菜单。
1. 点击浏览器扩展栏中的脚本管理器图标，选择脚本菜单中的设置入口。

设置面板采用分段按钮将配色作用域划分为 **「总体页面」** 与 **「作品详情页」** 两个独立标签页：
- **总体页面**：支持「跟随系统 / 浅色 / 深色」模式及 **樱红 (Sakura)**、**暮紫 (Lavender)**、**抹茶 (Matcha)**、**深海 (Cobalt)** 4 套主题色板。
- **作品详情页**：可独立开关「启用详情页独立配色」，默认跟随系统深浅色并开启 **封面动态取色（Dynamic）**。
- **浏览偏好**：支持切换卡片视图密度（舒适 / 紧凑 / 列表）、隐藏广告占位与点击章节自动播放。

### 快捷键

| 按键 | 功能 |
| :---: | :--- |
| `/` | 聚焦顶部搜索框 |
| `Space` | 播放 / 暂停（作品详情页，非按钮/输入框聚焦时） |
| `←` / `→` | 快退 / 快进 10 秒 |
| `[` / `]` | 上一章节 / 下一章节 |
| `M` | 静音切换 |
| `Esc` | 关闭抽屉、设置面板、下拉菜单或图片灯箱 |

## 🔧 本地开发与构建

> 环境要求：Node.js `>= 22.15.0`

1. 克隆仓库并安装依赖：
   ```bash
   git clone https://github.com/Jenision/japaneseasmr-md3e.git
   cd japaneseasmr-md3e
   npm install
   ```
1. 构建脚本与运行测试：
   ```bash
   npm run build   # 构建产物至 dist/japaneseasmr-md3e.user.js
   npm run dev     # 监听 src/ 变化实时增量构建
   npm test        # 运行 node:test 单元测试
   ```
1. 在脚本管理器中导入构建生成的 `dist/japaneseasmr-md3e.user.js`，刷新页面即可调试。

> [!NOTE]
> **分支与发版规范**：
> - 日常开发与 Bug 修复均在 `dev` 分支进行；`main` 仅在正式发版时合并更新并打 Tag。
> - 每次提交都会由 GitHub Actions 自动校验单元测试、构建产物语法以及 `dist/` 同步状态。

<div align="right">

[![][back-to-top]](#readme-top)

</div>

## 🔄 更新日志

### 最新版本

#### v1.0.0 (2027-01-02)

1. 架构重构与构建管线：
   - 完成模块化源码目录（`src/core/`、`src/features/`、`src/styles/`）与 `esbuild` 单文件打包管线，压缩内联 CSS 并统一输出至 `dist/japaneseasmr-md3e.user.js`。
   - 补全正式版 Userscript 元信息（作者、内联 SVG `@icon`、`@homepageURL`、`@supportURL`、`@updateURL` / `@downloadURL` 与 `www` 域名匹配）。
1. 视觉与交互体验：
   - 实现 MD3E 全局导航壳、四套精选主题色板与封面动态取色（补齐各色板 `inverse` Snackbar 令牌并优化浅色亮色相 WCAG AA 对比度）。
   - 完成首页/归档页三视图密度与统一排序（含「半年热门」与「随机」）、社团/CV/标签索引页、按月归档与 `/extended-search/` 排行页重构。
   - 实现非破坏式增强播放器、章节高亮均衡器、悬浮迷你播放器、断点续播、A-B 循环与高对比度评论区/灯箱。
1. 修复与加固：
   - 修复全局快捷键误拦截 `Alt/Ctrl/Cmd` 浏览器组合键与按钮聚焦 `Space` 激活问题；修复迷你播放器封面与下载链接未转义 `innerHTML` 隐患。
   - 修复 Plyr 外部调速导致倍速按钮失步、未加载元数据前点击续播 seek 失效、播完未清除断点记录及切源未重置 A-B 循环问题。
   - 优化作品卡片封面原生链接（支持中键 / `Ctrl/⌘` 新标签页打开）、归档升降序高亮判定、DLsite `RJ/BJ/VJ` 分区映射、非阻塞 Google Fonts 加载、`custom.css` 解析期拦截开销、`/tags/` 分组竞态兼容及无障碍 `:focus-visible` 焦点环。
1. 工程与质量：
   - 扩展至 11 组 `node:test` 核心回归单元测试，新增 GitHub Actions CI 自动验证测试、构建语法与 `dist/` 同步。

<div align="right">

[![][back-to-top]](#readme-top)

</div>

## 🔒 隐私声明

本脚本所有配置项、最近搜索记录、封面色相缓存及播放进度均仅保存在浏览器本地（`GM_setValue` / `localStorage`），不会向任何第三方服务器收集、上传或统计用户数据。脚本运行时仅按需加载 Google Fonts 排版字体（非阻塞）并在开启「封面动态取色」时通过 `@connect` 白名单在本地采样封面主色调。

## 🤝 参与贡献

欢迎通过以下方式参与贡献：

1. 提交 [Issue][github-issues-link] 反馈页面适配问题或功能建议
1. 提交 Pull Request 改进样式、交互与测试覆盖

[![][pr-welcome-shield]][pr-welcome-link]

## 🖼️ 效果预览

<div align="center">
  <img src="./assets/preview.png" alt="Japanese ASMR MD3E 预览图" width="85%" />
</div>

## 🙏 特别鸣谢

### 核心团队

- [Jenision](https://github.com/Jenision) - 项目作者

### 设计与参考

- 视觉与交互设计参考：[Material 3 Expressive](https://m3.material.io/)
- 图标风格参考：[Material Symbols Rounded](https://fonts.google.com/icons)
- README 排版参考：[maboloshi/github-chinese](https://github.com/maboloshi/github-chinese)

### 开源许可

本项目基于 [MIT License](./LICENSE) 开源。

<div align="right">

[![][back-to-top]](#readme-top)

</div>

## 📈 项目统计

<a href="https://star-history.dera.page/#Jenision/japaneseasmr-md3e&Timeline">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=Jenision/japaneseasmr-md3e&type=Timeline&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=Jenision/japaneseasmr-md3e&type=Timeline" />
    <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=Jenision/japaneseasmr-md3e&type=Timeline" width="75%" />
  </picture>
</a>

<div align="right">

[![][back-to-top]](#readme-top)

</div>

<!-- LINK GROUP -->

[back-to-top]: https://img.shields.io/badge/-BACK_TO_TOP-151515?style=flat-square
[github-project-link]: https://github.com/Jenision/japaneseasmr-md3e "Japanese ASMR — Material 3 Expressive"
[github-releases-link]: https://github.com/Jenision/japaneseasmr-md3e/releases "发行版"
[github-release-shield]: https://img.shields.io/github/v/release/Jenision/japaneseasmr-md3e?style=flat-square&logo=github&label=Release
[github-issues-link]: https://github.com/Jenision/japaneseasmr-md3e/issues "议题"
[github-issues-shield]: https://img.shields.io/github/issues/Jenision/japaneseasmr-md3e?style=flat-square&logo=github&label=Issue
[github-stars-link]: https://github.com/Jenision/japaneseasmr-md3e/stargazers "星标"
[github-stars-shield]: https://img.shields.io/github/stars/Jenision/japaneseasmr-md3e?style=flat-square&logo=github&label=Star
[github-forks-link]: https://github.com/Jenision/japaneseasmr-md3e/network "复刻"
[github-forks-shield]: https://img.shields.io/github/forks/Jenision/japaneseasmr-md3e?style=flat-square&logo=github&label=Fork
[github-license-link]: https://opensource.org/licenses/MIT "MIT 许可证"
[github-license-shield]: https://img.shields.io/github/license/Jenision/japaneseasmr-md3e?style=flat-square&logo=github&label=License
[pr-welcome-link]: https://github.com/Jenision/japaneseasmr-md3e/pulls
[pr-welcome-shield]: https://img.shields.io/badge/🤯_pr_welcome-%E2%86%92-ffcb47?labelColor=black&style=for-the-badge "欢迎提交 PR"
[Tampermonkey]: https://www.tampermonkey.net/ "篡改猴"
[Violentmonkey]: https://violentmonkey.github.io/ "暴力猴"
[ScriptCat]: https://docs.scriptcat.org/ "脚本猫"
[ChromeXt]: https://github.com/JingMatrix/ChromeXt "ChromeXt"
[Stay]: https://apps.apple.com/cn/app/stay-for-safari-%E6%B5%8F%E8%A7%88%E5%99%A8%E4%BC%B4%E4%BE%A3/id1591620171 "Stay"
[Userscripts]: https://github.com/quoid/userscripts "Userscripts"
[main-jsdelivr]: https://cdn.jsdelivr.net/gh/Jenision/japaneseasmr-md3e@main/dist/japaneseasmr-md3e.user.js "jsDelivr 镜像源（正式版）"
[main-github]: https://raw.githubusercontent.com/Jenision/japaneseasmr-md3e/main/dist/japaneseasmr-md3e.user.js "GitHub 源（正式版）"
[dev-jsdelivr]: https://cdn.jsdelivr.net/gh/Jenision/japaneseasmr-md3e@dev/dist/japaneseasmr-md3e.user.js "jsDelivr 镜像源（开发版）"
[dev-github]: https://raw.githubusercontent.com/Jenision/japaneseasmr-md3e/dev/dist/japaneseasmr-md3e.user.js "GitHub 源（开发版）"
