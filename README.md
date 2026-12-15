# 潜意识之境 · Realm of Unconscious

一个以精神分析理论为主题的 Vue 3 科普网站。网站采用多页面专题结构，从首页主题入口出发，探索基础概念、理论人物、人格结构与梦境等内容。

> 本项目仅用于心理学知识科普与学习交流，不构成临床诊断、心理治疗或医疗建议。如有持续心理困扰，请向具备相应资质的专业人士寻求帮助。

## 功能概览

- 多页面专题导航：首页、基础概念、理论脉络、人格结构、梦境探索、参考资料和探索画像，桌面端展示 7 项，移动端折叠为菜单面板。
- 探索入口：首页按主题卡片引导用户进入感兴趣的专题。
- 精神分析基础概念：介绍潜意识、梦与联想、心理防御等主题。
- 人格三元结构：可交互切换本我（Id）、自我（Ego）和超我（Superego）。
- 理论发展史：以时间轴形式展示弗洛伊德、荣格、阿德勒和拉康等理论节点。
- 梦境实验室：选择梦境意象，查看基于精神分析视角的示例解读，并可标记“与我共鸣”的梦境。
- 随身助手：全站悬浮入口与侧边抽屉，可记录近期关注、状态、自述与梦境片段，支持自定义标签、当下理智/感性光谱、能量水位滑块、实时倾向预览与领域点亮进度。
- 今日意象抽卡：点击“抽取今日意象”打开全屏 3D 塔罗式弹窗，体验星盘轮播、3D 翻转揭晓与“收下此意象”同步；8 张艺术卡面与统一牌背位于 `public/images/cards/`。
- 专属探索画像：在最后一站 `/portrait` 生成“潜意识原型称号”、三元能量雷达、机制星轨、意象词云、共鸣人物、推荐书单与可勾选的微行动清单；卡片默认只展示核心词与一句白话结论，原典与算法说明默认折叠。
- 全局状态：使用 Pinia 管理人格选择、滚动深度、音频开关与随身助手状态。
- 响应式界面：导航栏在桌面端单行排布 7 个入口，窄屏切换为折叠菜单，避免换行与拥挤。
- 可读性：专题入口与正文中的文字链接采用统一字号，并提供清晰的交互提示。

## 技术栈

- Vue 3
- Vite
- Vue Router
- Pinia
- SQLite（Better SQLite3 + Node.js API）
- CSS3

## 项目结构

```text
database/
├── schema/                 # 数据库结构迁移
├── seeds/                  # 初始方向、人物、书籍、章节和梦境数据
├── init.js                 # 初始化数据库
└── psychoanalysis.db       # 本地 SQLite 数据库（自动生成）
server/
└── index.js                # SQLite 只读 JSON API
src/
├── components/             # 页面区块与公共组件
│   ├── AppNavbar.vue       # 顶部导航与静谧模式开关
│   ├── UniverseBackground.vue # 全站宇宙粒子背景
│   ├── GalaxyCanvas.vue    # 首页 Canvas 粒子星系
│   ├── HeroSection.vue     # 首屏
│   ├── IntroductionSection.vue
│   ├── TheorySection.vue
│   ├── TimelineSection.vue # 理论发展史
│   ├── DreamLab.vue        # 梦境实验室
│   ├── PersonalitySection.vue
│   ├── ReferenceSection.vue # 参考资料与内容说明
│   ├── AssistantWidget.vue # 随身助手悬浮入口与侧边抽屉
│   ├── AssistantPanel.vue  # 显式记录表单与本地足迹面板
│   ├── PortraitReport.vue  # 专属探索画像报告
│   ├── PortraitRadar.vue   # 精神结构三元能量雷达（原生 SVG）
│   ├── PortraitMechanismOrbit.vue # 防御与加工机制星轨能量条
│   ├── PortraitWordCloud.vue # 潜意识意象星云词云
│   ├── ImageryDrawModal.vue # 全屏 3D 塔罗式意象抽卡弹窗
│   └── AppFooter.vue       # 全站页脚
├── composables/            # 路由停留时长等行为采集
├── data/                   # 理论、梦境与助手词表数据
├── router/                 # Vue Router 多页面路由
├── stores/                 # Pinia 全局状态（含本地持久化的助手 Store）
├── services/               # 前端 API 请求与可选 AI 润色适配器
├── utils/                  # 助手数据校验与本地画像匹配算法
├── views/                  # 首页与各专题页面
│   ├── HomeView.vue
│   ├── FoundationsView.vue
│   ├── TheoriesView.vue
│   ├── PersonalityView.vue
│   ├── DreamsView.vue
│   ├── ReferencesView.vue
│   └── PortraitView.vue    # 专属探索画像页面
├── App.vue                 # 路由出口
├── main.js                 # 应用入口
└── style.css               # 全局样式
```

## 本地运行

```bash
npm install
npm run db:init
npm run dev
```

`npm run dev` 会同时启动 Vite 前端和 SQLite API。人格结构、理论人物时间轴、梦境实验室和参考资料页面从 `database/psychoanalysis.db` 读取数据。理论人物列表只加载摘要，展开后加载详情；参考资料支持关键词、出版年份、精神分析方向筛选、服务端分页和书籍详情。新增数据库结构放在 `database/schema/`，初始内容放在 `database/seeds/`；运行 `npm run db:init` 应用迁移并载入种子数据。

### 随身助手与专属画像

- 助手的显式记录（含自定义标签、光谱滑块与今日意象）和行为偏好保存在浏览器 `localStorage`（键名 `psycho-assistant:profile:v1`），不会写入 SQLite；可在助手“我的足迹”中查看 6 个领域的点亮进度、关闭记录或清空全部数据。
- 画像页面 `/portrait` 通过只读接口 `GET /api/assistant/context` 读取科普内容，在浏览器本地完成匹配；未启动 API 时会显示加载失败提示与重试入口。
- AI 润色为可选扩展，默认关闭。只有配置 `VITE_ASSISTANT_AI_ENDPOINT` 且用户在助手中明确同意后才会发送结构化摘要；真实 API Key 必须放在你自己的服务端代理中，不要写入 `VITE_` 环境变量。

构建生产版本：

```bash
npm run build
```

预览构建产物：

```bash
npm run preview
```

生产预览时还需在另一个终端运行 `npm run dev:api`，并确保 API 与前端部署配置一致。

## 开发约定

- 新增专题页面时，在 `src/router/index.ts` 注册路由，并在导航或相关内容中提供入口。
- 多页面共享的导航与页脚由 `App.vue` 统一编排；专题内容组件应保持可复用。
- 跨组件共享状态统一通过 `usePsychoStore` 管理；不要重复创建相同全局状态。
- 页面内容仅作科普，请保留学术免责声明并避免作出诊断性表述。
- 提交前请运行 `npm run build`，并确认未包含其他成员的无关改动。