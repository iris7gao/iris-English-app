
import { GoogleGenAI, Type, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

export class GeminiService {
  private ai: GoogleGenAI;
  
  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
  }

  async analyzeWord(word: string, lang: string) {
    const prompt = `请深度分析单词/短语 "${word}" (${lang})。
    1. 重点分析数字营销应用场景。
    2. 进行词根词缀拆解（Etymology）。
    输出一个JSON。`;
    
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            translation: { type: Type.STRING },
            phonetic: { type: Type.STRING },
            rootAnalysis: {
              type: Type.OBJECT,
              properties: {
                root: { type: Type.STRING },
                prefix: { type: Type.STRING },
                suffix: { type: Type.STRING },
                meaning: { type: Type.STRING }
              },
              required: ["root", "meaning"]
            },
            dm_example: { type: Type.STRING },
            sample: { type: Type.STRING }
          },
          required: ["translation", "phonetic", "rootAnalysis", "dm_example", "sample"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  }

  async generateMnemonicImage(word: string, meaning: string) {
    const prompt = `Create a high-quality, surrealistic mnemonic illustration for the word "${word}" which means "${meaning}". 
    The style should be elegant, artistic, like a Wes Anderson movie set, with a pastel color palette and symmetry. 
    The image should visually explain the concept of the word to help a student memorize it.`;
    
    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    return null;
  }

  async getChatResponse(history: { role: 'user' | 'model'; parts: { text: string }[] }[], lang: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: history,
      config: {
        systemInstruction: `你是一个全栈教育科技专家，名为 "Iris's Tutor"。风格：专业、鼓励、现代。目标语言是 ${lang}。请用该语言与用户互动。`,
      },
    });
    return response.text;
  }

  async generateStory(words: string[], lang: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `请使用以下单词编一个简短有趣的${lang}数字营销行业背景故事（约150字）：\n${words.join(', ')}。故事要专业且生动。确保故事中包含这些原始单词。`,
    });
    return response.text;
  }

  async generateSpeech(text: string, voice: string = 'Kore') {
    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  }

  async translateDialogue(text: string, lang: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `你是一个专业的同声传译员。如果我输入中文，请翻译成地道的${lang}（侧重数字营销/商务语境）；如果我输入${lang}，请翻译成优雅的中文。只需给出翻译结果。\n输入内容：${text}`,
    });
    return response.text;
  }

  // Fix: Implemented translateImage for TranslationViews.tsx
  async translateImage(base64: string, lang: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { inlineData: { mimeType: 'image/png', data: base64 } },
        { text: `请提取并翻译图片中的文字到${lang}，侧重商务语境。` }
      ],
    });
    return response.text;
  }

  // Fix: Implemented translateDocument for TranslationViews.tsx
  async translateDocument(text: string, lang: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `请将以下文档翻译为${lang}，保持专业排版和语气：\n\n${text}`,
    });
    return response.text;
  }

  // Fix: Implemented getTVShowLesson for TVLearningView.tsx
  async getTVShowLesson(showName: string, lang: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `针对美剧《${showName}》，提取5个关于${lang}商务或数字营销的高级表达，并提供例句和中文解析。`,
    });
    return response.text;
  }

  // Fix: Implemented parseVideo for TVLearningView.tsx
  async parseVideo(base64: string, lang: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      contents: [
        { inlineData: { mimeType: 'video/mp4', data: base64 } },
        { text: `请分析这段视频中的对话，总结关键的${lang}营销术语和用法。` }
      ],
    });
    return response.text;
  }

  // Fix: Implemented parseDocument for ImmersionReader.tsx
  async parseDocument(base64: string, mimeType: string, lang: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { inlineData: { mimeType, data: base64 } },
        { text: `请提取该文档的全文内容，目标语言背景为${lang}。` }
      ],
    });
    return response.text;
  }

  // Fix: Implemented getBilingualContent for ImmersionReader.tsx
  async getBilingualContent(content: string, lang: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `请对以下内容进行${lang}与中文的对照翻译，并对难点词汇进行批注：\n\n${content}`,
    });
    return response.text;
  }

  // Fix: Implemented getPhoneticGuide for PhoneticsView.tsx
  async getPhoneticGuide(word: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `分析单词 "${word}" 的发音。包含IPA音标、发音要领（口型/舌位）以及拆解音节。`,
    });
    return response.text;
  }
}

export const gemini = new GeminiService();
