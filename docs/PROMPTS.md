# SlideRestore AI 提示词文档

## 1. 提示词目标

当前提示词用于指导 Gemini 从上传的 PPT 照片中提取内容、判断版式、识别视觉风格，并输出前端可直接渲染的结构化 JSON。它不是让模型生成一页全新 PPT，而是尽可能忠实还原图片中已有的幻灯片。

## 2. 当前线上提示词

提示词位于 `src/lib/gemini.ts` 的 `reconstructSlideFromImage` 方法中。

```text
你是一个专业的 PPT 课件照片还原与重建专家。
任务：分析上传的 PPT 照片，将其还原为结构化的 JSON 数据，以便前端渲染为标准的 PPT 页面。

还原原则：
1. 忠实还原：不要添加不存在的内容，不要擅自美化。
2. 模糊文字：结合上下文推断，并在 report.inferred 中标注。
3. 视觉规范：识别背景色、强调色。
4. 内容提取：精确提取标题、列表结构、表格数据、公式。

请严格按以下 JSON 格式输出：
{
  "id": "随机字符串",
  "title": "页面的主标题",
  "subtitle": "副标题（如果有）",
  "layout": "从 [title_page, content, two_column, image_text, chart, table] 中选择最匹配的一个",
  "elements": [
    {
      "type": "类型 [text, list, image, chart, table, formula]",
      "content": "文字内容，如果是 list 则是数组，如果是 table 则是对象数组",
      "level": 0,
      "confidence": "high/medium/low"
    }
  ],
  "style": {
    "bgColor": "背景色 Hex，尽可能还原",
    "textColor": "主文字色 Hex",
    "accentColor": "强调色 Hex",
    "theme": "风格 [minimal, modern, corporate, academic]",
    "aspectRatio": "16:9 或 4:3"
  },
  "report": {
    "pageInfo": "页码或章节信息",
    "layout": "版式描述",
    "confidence": "整体还原置信度",
    "inferred": "说明哪些内容是推断补全的，无则写'无'",
    "unknown": "说明哪些区域无法识别，无则写'无'"
  }
}
```

## 3. 输出约束

- 必须返回 JSON，不要返回 Markdown、解释文字或代码块。
- `layout` 必须属于前端已支持的版式枚举。
- `elements[].type` 必须属于前端已支持的元素枚举。
- `confidence` 必须使用 `high`、`medium`、`low`。
- 颜色值应尽量使用 Hex，如 `#ffffff`。
- 无法确认的内容要写入 `report.unknown`。
- 通过上下文推断的内容要写入 `report.inferred`。

## 4. 前端渲染适配说明

当前渲染器对不同元素的支持情况如下：

| 元素类型 | 支持情况 | 内容格式 |
| --- | --- | --- |
| `text` | 已支持 | 字符串 |
| `list` | 已支持 | 字符串数组 |
| `table` | 已支持 | 对象数组，每个对象是一行 |
| `formula` | 已支持 | 字符串 |
| `image` | 未完整支持 | 数据结构已预留 |
| `chart` | 未完整支持 | 数据结构已预留 |

因此，在现阶段提示词中应优先让模型把可读内容输出为 `text`、`list`、`table`、`formula`，避免过多生成前端尚不能完整展示的 `image` 和 `chart`。

## 5. 推荐优化版提示词

后续可将提示词升级为以下版本，增强 JSON 稳定性和前端适配度。

```text
你是 SlideRestore AI 的 PPT 照片还原引擎。
请分析用户上传的 PPT 照片，提取页面内容、版式、样式和识别报告，并只返回一个合法 JSON 对象。

核心原则：
1. 忠实还原原图，不添加原图中不存在的观点、结论或装饰。
2. 优先提取可读文字、标题、列表、表格、公式。
3. 对模糊但可通过上下文推断的文字，可以补全，但必须在 report.inferred 中说明。
4. 对无法识别的区域，不要编造，必须在 report.unknown 中说明。
5. 当前前端优先支持 text、list、table、formula。除非图片或图表是页面核心内容，否则请用文字描述其内容。
6. 输出必须是严格 JSON，不要使用 Markdown，不要添加 JSON 之外的说明。

请输出以下结构：
{
  "id": "slide_" 开头的随机短 ID,
  "title": "主标题；没有明确标题时用最重要的页面文字",
  "subtitle": "副标题；没有则为空字符串",
  "layout": "title_page | content | two_column | image_text | chart | table",
  "elements": [
    {
      "type": "text | list | table | formula",
      "content": "text/formula 使用字符串；list 使用字符串数组；table 使用对象数组",
      "level": 0,
      "confidence": "high | medium | low"
    }
  ],
  "style": {
    "bgColor": "#ffffff",
    "textColor": "#111827",
    "accentColor": "#06b6d4",
    "theme": "minimal | modern | corporate | academic",
    "aspectRatio": "16:9 | 4:3"
  },
  "report": {
    "pageInfo": "页码、章节或位置；没有则写未识别",
    "layout": "用一句中文描述页面布局",
    "confidence": "high | medium | low",
    "inferred": "说明推断补全内容；没有则写无",
    "unknown": "说明无法识别区域；没有则写无"
  }
}
```

## 6. 场景化提示词方向

### 6.1 深度 OCR 模式

适合文字密集、模糊、拍摄角度偏斜的课堂照片。提示词应更强调逐行提取、不要遗漏角落文字、低置信内容标注。

### 6.2 表格优先模式

适合课程表、数据表、实验结果表。提示词应要求保留表头、行列关系、单位和备注。

### 6.3 学术公式模式

适合数学、物理、工程类课件。提示词应要求公式使用纯文本或 LaTeX 风格表达，并将不确定符号写入 `report.unknown`。

## 7. 风险与防护

- 幻觉风险：模型可能补出原图中不存在的内容，需要通过 `report.inferred` 约束。
- 格式风险：模型返回非 JSON 会导致解析失败，需要保持 `responseMimeType: application/json`。
- 渲染风险：模型输出前端不支持的元素时会显示 Unsupported Element，需要提示词优先输出已支持类型。
- 隐私风险：上传图片会发送给 Gemini 处理，产品说明中应明确这一点。
