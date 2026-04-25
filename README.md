# SlideRestore AI

SlideRestore AI 是一个面向课堂、培训和会议场景的 PPT 照片还原工具。用户上传现场拍摄的幻灯片照片后，应用会调用 Gemini 多模态模型识别内容与版式，并在浏览器中重建为可导出的 16:9 和 4:3 幻灯片图片。

## 当前能力

- 上传单张 PPT 照片并自动开始重建。
- 识别标题、正文、列表、表格、公式和基础版式。
- 根据 AI 返回的结构化 JSON 渲染数字幻灯片。
- 同时预览 16:9 宽屏版和 4:3 标准版。
- 一键导出 PNG 图片。
- 展示重建报告，包括版式、置信度、推断补全和无法识别区域。
- 在设置中配置 Gemini API Key，并保存到浏览器本地。

## 使用方式

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 Gemini API Key

方式一：创建 `.env.local`，写入：

```bash
GEMINI_API_KEY="你的 Gemini API Key"
```

方式二：启动应用后，点击右上角设置按钮，在界面中输入并保存 API Key。该 Key 会保存在当前浏览器的 `localStorage` 中。

### 3. 启动开发环境

```bash
npm run dev
```

默认访问地址：

```text
http://localhost:3000
```

### 4. 构建生产版本

```bash
npm run build
```

## 用户流程

1. 打开应用。
2. 首次使用时配置 Gemini API Key。
3. 点击上传区域选择 PPT 照片。
4. 等待 AI 分析并重建页面。
5. 查看 16:9 和 4:3 预览。
6. 查看右侧重建报告。
7. 下载需要的 PNG，或重新构建、上传新照片。

## 项目结构

```text
.
├── docs/
│   ├── DESIGN_INTERFACE.md
│   ├── PRD.md
│   ├── PROMPTS.md
│   └── USER_FLOW.md
├── src/
│   ├── components/
│   │   ├── Settings.tsx
│   │   ├── Sidebar.tsx
│   │   └── SlideRenderer.tsx
│   ├── lib/
│   │   ├── gemini.ts
│   │   └── utils.ts
│   ├── types/
│   │   └── slide.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## 文档

- [产品需求文档](docs/PRD.md)
- [提示词文档](docs/PROMPTS.md)
- [界面设计文档](docs/DESIGN_INTERFACE.md)
- [用户使用流程图](docs/USER_FLOW.md)

## 技术栈

- React 19
- Vite 6
- TypeScript
- Tailwind CSS 4
- Gemini API：`@google/genai`
- 动效：`motion`
- 图标：`lucide-react`
- 图片导出：`html-to-image`

## 当前限制

- 当前只支持单张图片处理，批处理按钮尚未接入真实逻辑。
- 当前导出格式为 PNG，暂不支持 PPTX。
- 图片和图表元素的数据结构已预留，但渲染能力还不完整。
- 页面提示中提到的拖拽上传和深度 OCR 模式尚未完整实现。
- 上传的图片会发送给 Gemini 模型处理，请不要上传不应发送到第三方模型服务的敏感内容。
