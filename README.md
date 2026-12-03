<p align="center">
  <img src="src/assets/brand/zhixu-atlas-logo.png" width="120" alt="知序 ATLAS 标志" />
</p>

<h1 align="center">知序 ATLAS</h1>

<p align="center"><strong>把知识画成图版 · 本地优先的学习图鉴</strong></p>

<p align="center">
  <a href="https://37mhr622naqqrpwm3wh.traesite.cn"><img src="https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E4%BD%93%E9%AA%8C-%E7%9F%A5%E5%BA%8F%20ATLAS-191919?style=flat-square" alt="在线体验" /></a>
  <img src="https://img.shields.io/badge/%E7%89%88%E6%9C%AC-V0.1.0-2C6DB2?style=flat-square" alt="版本 V0.1.0" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 5" />
  <img src="https://img.shields.io/badge/IndexedDB-Dexie-2C6DB2?style=flat-square" alt="IndexedDB" />
</p>

知序是一个**本地优先**的学习工作台。它把课程与笔记、可核对的学科图鉴、动态科学模型、错题本和语境英语放在同一个空间里，围绕**真实内容**组织学习，而不是用打卡和推送制造焦虑。

笔记就是笔记，错题就是错题；内置知识只读、标注出处，学习成果只由你自己产生。所有数据保存在浏览器的 IndexedDB 中，不经过账号，也不上传到服务器。

<p align="center"><strong>当前版本 V0.1.0 · 本阶段功能定稿</strong></p>

> **在线体验**：<https://37mhr622naqqrpwm3wh.traesite.cn>
>
> **版本**：V0.1.0　·　**技术栈**：React 18 + TypeScript + Vite 5 + Tailwind CSS
>
> **AI 声明**：本项目使用 Trae / AI 辅助开发，核心设计、内容组织、验收由作者完成。

---

## 目录

- [界面预览](#界面预览)
- [核心能力](#核心能力)
- [内置内容](#内置内容)
- [设计语言](#设计语言)
- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [项目结构](#项目结构)
- [数据与隐私](#数据与隐私)
- [版本与迭代](#版本与迭代)
- [测试与校验](#测试与校验)
- [文档](#文档)

---

## 界面预览

<p align="center">
  <img src="docs/screenshots/home-desktop.png" alt="首页" />
</p>

| 知识图鉴 · 动态模型 | 语境英语 |
| --- | --- |
| <img src="docs/screenshots/knowledge-map.png" alt="知识图鉴" /> | <img src="docs/screenshots/english.png" alt="语境英语" /> |

<p align="center">
  <img src="docs/screenshots/note-editor.png" alt="笔记编辑" />
</p>

<p align="center">
  <img src="docs/screenshots/home-mobile.png" width="300" alt="移动端首页" />
</p>

---

## 核心能力

### 课程与笔记
课程是卷宗，笔记是册页。随手记、Markdown 导入、按课程归档；正文自动保存，标题与内容都可检索。

- 双标签页与快速刷新下按笔记 ID 绑定，避免互相覆盖。
- 概念从正文中识别，并关联到图鉴；笔记是概念的出处。

### 知识图鉴
把真实概念画成图版：定义、公式、来源笔记，与已验证的学科图解、动态模型一起阅读。

- 按学科门类组织的只读知识库，支持概念名、英文名与别名搜索。
- 内置知识不写入你的笔记与学习成果，出处可核对。
- 宽屏下知识关系织线停靠展示，不遮挡正文。

### 动态科学模型
- 73 个可交互模型，覆盖高等数学、线性代数、概率、电路、自动化、物理、经济学、管理学、生物、心理、人文、设计与农学。
- 拖动参数实时联动公式、图像与数值，结果由真实计算得出。

### 错题本
收录题目、答案与解析，关联真实知识点。待复习或已掌握由你自己判断，不生成虚假掌握率。

### 语境英语
单词、短语与句子在语境中练习，复习节奏基于真实学习记录。

- 四种练习：**TYPE 打字背诵**、**FLOW 快速判断**、**CLOZE 语境填空**、**LISTEN 听音默写**。
- 逐字输入、空行校验与标点提示；优先使用系统语音，无英语音色时以中文释义兜底。
- 覆盖基础、四六级、考研、专业词与场景句等内容包。

### 其他
- **统一搜索与收藏**：标题、正文、概念统一检索，收藏常用内容。
- **知识足迹**：记录真实的浏览与学习行为，不制造连续打卡。
- **数据备份**：导出 / 恢复 JSON，恢复只新增或补全，不删除现有内容。
- **响应式**：桌面、平板、手机三档布局；移动端侧栏支持键盘焦点与 Esc 关闭；短屏下侧栏可滚动到底部。

---

## 内置内容

| 项目 | 数量 |
| --- | --- |
| 内置知识条目 | 1156 条 |
| 覆盖学科 | 50 个 |
| 学科门类 | 12 个 |
| 动态科学模型 | 73 个 |
| 英语内容包 | 31 个（基础 / 四六级 / 考研 / 专业 / 场景句） |

> 内置知识来自公开来源，只读，不计入你的笔记与学习成果。

---

## 设计语言

**Neo-Bauhaus × Swiss Graphic Design × Kinetic Typography**

- 纸张底色、黑色描边与网格构成版面，蓝、黄、绯红作为功能色。
- 大字号中文标题、等宽编号与几何图形形成秩序感。
- 动效克制，只用于反馈与转场，不干扰阅读。

四条产品价值观：**知识自由、数据自主、主动探索、简单至上**。

---

## 技术栈

| 层 | 选型 |
| --- | --- |
| 框架 | React 18 + TypeScript（strict） |
| 构建 | Vite 5 |
| 样式 | Tailwind CSS + 自定义 PostCSS 插件 |
| 编辑器 | TipTap / ProseMirror |
| 公式 | KaTeX（字体 `font-display: swap`） |
| 存储 | Dexie 4 / IndexedDB（本地优先） |
| 语音 | Web Speech API / SpeechSynthesis |

---

## 快速开始

需要 Node.js 20 LTS 或更高版本。

```bash
# 安装依赖
npm install

# 本地开发（默认 http://127.0.0.1:5180）
npm run dev

# 类型检查 + 生产构建
npm run build

# 预览构建产物
npm run preview
```

其他脚本：

```bash
npm run gen:knowledge     # 重新生成公共知识索引
npm run check:knowledge   # 校验知识库与公开索引一致性
```

---

## 项目结构

```text
zhixu-atlas/
├─ src/
│  ├─ assets/brand/      品牌徽章与站点图标
│  ├─ components/        界面组件（首页、图鉴、编辑器、英语等）
│  ├─ data/knowledge/    内置知识，按门类分片懒加载
│  ├─ data/english/      英语词句内容包与生成索引
│  ├─ db/                Dexie / IndexedDB 数据层与种子数据
│  ├─ lib/               搜索、备份、导入、关系与草稿等逻辑
│  ├─ models/            动态科学模型（按学科分组懒加载）
│  └─ types/             共享类型定义
├─ docs/                 设计记录、验收报告与界面截图
├─ tests/                知识 / 模型 / 英语 / 可靠性等测试
├─ scripts/              知识索引生成与内容检查脚本
├─ index.html
├─ vite.config.ts
└─ package.json
```

---

## 数据与隐私

知序是**本地优先**的：课程、笔记、概念、错题、英语记录与收藏都保存在浏览器本地的 IndexedDB 中，不经过账号，也不上传到服务器。

真实限制：

- 本地存储不等于云同步，换设备不会自动带走数据。
- 清理浏览器数据、使用隐私模式或重装系统可能丢失内容。
- 备份是手动导出；恢复只新增或补全，不会删除现有内容。
- 内置知识来自公开来源，只读，不计入你的笔记与学习成果。

---

## 版本与迭代

- **V0.1.0**：当前阶段的定稿版本，功能、数据模型与本地存储格式在此版本稳定，对应 Git 标签 `v0.1.0`。
- 后续迭代将保持对现有本地数据的兼容，优先修复缺陷与体验细节，不轻易改动持久化结构。
- 版本变更见 [更新日志](CHANGELOG.md)，开发与验收记录见 [开发与验收记录](docs/competition-log.md)。

---

## 测试与校验

仓库内包含面向知识库、动态模型、语境英语、导入、错题与可靠性的测试与检查脚本：

```text
tests/
├─ knowledge/     知识库与公开索引一致性
├─ models/        动态模型数学计算
├─ english/       英语内容与练习流程
├─ import/        Markdown 导入
├─ mistakes/      错题解析与备份
├─ discovery/     概念发现
├─ formulas/      公式与术语
├─ glossary/      术语表
├─ reliability/   保存与恢复可靠性
└─ qa/            端到端与响应式检查
```

---

## 文档

- [更新日志](CHANGELOG.md)
- [开发与验收记录](docs/competition-log.md)
- [验收报告](docs/competition/acceptance-v0.1.0-report.md)
- [证据报告](docs/competition/evidence-report.md)

---

## 许可证

本项目采用 [MIT 许可证](LICENSE)。Copyright (c) 2026 tjkylian。

---

<p align="center"><sub>知序 · 知识没有边界，成长自有其序。</sub></p>
