import { GoogleGenAI } from "@google/genai";
import { ReconstructedSlide } from "../types/slide";

const getGeminiKey = () => {
  const localStorageKey = localStorage.getItem("gemini_api_key");
  if (localStorageKey) return localStorageKey;
  return (process as any).env.GEMINI_API_KEY || "";
};

export async function reconstructSlideFromImage(base64Image: string): Promise<ReconstructedSlide> {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error("Missing Gemini API Key. Please set it in settings.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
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
`;

  const imagePart = {
    inlineData: {
      data: base64Image.split(",")[1],
      mimeType: "image/jpeg",
    },
  };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts: [{ text: prompt }, imagePart] },
    config: {
      responseMimeType: "application/json",
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("AI 未能生成任何内容。");
  }
  
  try {
    return JSON.parse(text) as ReconstructedSlide;
  } catch (e) {
    console.error("Failed to parse Gemini response:", text);
    throw new Error("AI 返回了无效的数据格式，请重试。");
  }
}
