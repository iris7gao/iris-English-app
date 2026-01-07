
import React, { useState, useRef, useEffect } from 'react';
import { gemini } from '../services/geminiService';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

interface DialogueRecord {
  original: string;
  translated: string;
  timestamp: number;
  type: 'text' | 'voice';
}

interface Props {
  targetLang: string;
}

const DialogueTranslateView: React.FC<Props> = ({ targetLang }) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<DialogueRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [history]);

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const createBlob = (data: Float32Array) => {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) int16[i] = data[i] * 32768;
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const toggleVoiceMode = async () => {
    if (isLive) {
      setIsLive(false);
      sessionRef.current?.close();
      return;
    }

    setIsLive(true);
    setLoading(true);

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    
    let currentInputText = '';
    let currentOutputText = '';

    const sessionPromise = ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: async () => {
          setLoading(false);
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const source = audioContextRef.current!.createMediaStreamSource(stream);
          const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
          scriptProcessor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const pcmBlob = createBlob(inputData);
            sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
          };
          source.connect(scriptProcessor);
          scriptProcessor.connect(audioContextRef.current!.destination);
        },
        onmessage: async (message: LiveServerMessage) => {
          if (message.serverContent?.inputTranscription) {
            currentInputText += message.serverContent.inputTranscription.text;
          }
          if (message.serverContent?.outputTranscription) {
            currentOutputText += message.serverContent.outputTranscription.text;
          }
          if (message.serverContent?.turnComplete) {
            if (currentInputText && currentOutputText) {
              setHistory(prev => [...prev, {
                original: currentInputText,
                translated: currentOutputText,
                timestamp: Date.now(),
                type: 'voice'
              }]);
            }
            currentInputText = '';
            currentOutputText = '';
          }

          const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64Audio && outputAudioContextRef.current) {
            const ctx = outputAudioContextRef.current;
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
            sourcesRef.current.add(source);
            source.onended = () => sourcesRef.current.delete(source);
          }

          if (message.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => s.stop());
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        },
        onclose: () => setIsLive(false),
        onerror: (e) => { console.error(e); setIsLive(false); }
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
        },
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        systemInstruction: `你是一个专业的同声传译员。如果你听到中文，请立即翻译成地道的商务/数字营销${targetLang}；如果你听到${targetLang}，请翻译成优雅的中文。请简短直接。`,
      }
    });

    sessionRef.current = await sessionPromise;
  };

  const handleTextTranslate = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    const textToTranslate = input.trim();
    setInput('');
    try {
      // Fix: Added targetLang as the second argument
      const translated = await gemini.translateDialogue(textToTranslate, targetLang);
      setHistory(prev => [...prev, {
        original: textToTranslate,
        translated: translated || '',
        timestamp: Date.now(),
        type: 'text'
      }]);
    } catch (e) {
      alert("翻译请求超时，请重试。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-100px)] animate-in fade-in duration-700">
      <header className="mb-8 flex justify-between items-center">
        <div className="relative">
          <h2 className="text-5xl font-black text-budapest-deepPink serif italic">同声传译</h2>
          <div className="flex items-center gap-3 mt-3">
            <div className="h-1 w-12 bg-budapest-gold rounded-full"></div>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">The Concierge Interpreter</p>
          </div>
        </div>
        
        <button
          onClick={toggleVoiceMode}
          className={`group px-8 py-4 rounded-full font-black tracking-widest uppercase text-xs transition-all flex items-center gap-3 shadow-2xl gold-border ${
            isLive 
              ? 'bg-red-500 text-white animate-pulse' 
              : 'bg-white text-budapest-luxury hover:bg-budapest-luxury hover:text-white'
          }`}
        >
          <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-white' : 'bg-red-500 animate-pulse'}`}></div>
          {isLive ? '停止实时翻译' : '开启语音翻译'}
        </button>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto pr-4 space-y-8 mb-8 custom-scrollbar">
        {history.length === 0 && !isLive ? (
          <div className="h-full flex flex-col items-center justify-center opacity-40 text-center grayscale hover:grayscale-0 transition-all">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-budapest-pink blur-3xl opacity-30 animate-pulse"></div>
              <i className="fas fa-headset text-8xl text-budapest-gold relative z-10"></i>
            </div>
            <p className="serif font-black text-2xl text-slate-700">欢迎来到翻译官邸</p>
            <p className="text-slate-500 mt-2 italic max-w-xs">AI 礼宾员已就位，随时为您提供中英同传服务</p>
          </div>
        ) : (
          history.map((item, idx) => (
            <div 
              key={idx} 
              className={`flex flex-col animate-in slide-in-from-bottom-6 duration-500 ${item.type === 'voice' ? 'items-start' : 'items-end'}`}
            >
              <div className={`max-w-[85%] group relative ${item.type === 'voice' ? 'text-left' : 'text-right'}`}>
                <div className={`p-8 rounded-[2.5rem] shadow-2xl gold-border luxury-shadow transition-all hover:scale-[1.02] ${
                  item.type === 'voice' 
                    ? 'bg-white rounded-bl-none text-slate-800' 
                    : 'bg-budapest-luxury rounded-br-none text-white'
                }`}>
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 opacity-60">
                      <i className={`fas ${item.type === 'voice' ? 'fa-microphone-lines' : 'fa-keyboard'} text-xs`}></i>
                      <span className="text-[10px] font-black tracking-widest uppercase">Original Input</span>
                    </div>
                    <p className={`italic font-medium ${item.type === 'voice' ? 'text-slate-500' : 'text-budapest-pink/80'}`}>
                      "{item.original}"
                    </p>
                    <div className={`h-px w-full ${item.type === 'voice' ? 'bg-budapest-gold/20' : 'bg-white/10'}`}></div>
                    <p className={`text-2xl font-black serif tracking-tight ${item.type === 'voice' ? 'text-budapest-deepPink' : 'text-budapest-pink'}`}>
                      {item.translated}
                    </p>
                  </div>
                </div>
                <span className="text-[9px] font-bold text-slate-400 mt-3 block uppercase tracking-tighter px-4">
                  {new Date(item.timestamp).toLocaleTimeString()} • {item.type.toUpperCase()} MODE
                </span>
              </div>
            </div>
          ))
        )}
        
        {isLive && (
          <div className="bg-white/60 backdrop-blur-md border-2 border-budapest-gold/30 rounded-[3rem] p-12 text-center animate-pulse gold-border luxury-shadow">
            <div className="flex justify-center gap-2 h-16 items-center mb-6">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="w-2 bg-budapest-gold rounded-full animate-[voice-wave_1.5s_infinite]" style={{ animationDelay: `${i * 0.12}s` }}></div>
              ))}
            </div>
            <p className="text-budapest-luxury font-black serif text-xl italic">正在聆听您的智慧...</p>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Live interpretation in progress</p>
          </div>
        )}
      </div>

      <div className="flex gap-4 bg-white/80 backdrop-blur-xl p-5 rounded-[3rem] shadow-2xl border-2 border-budapest-gold/20 sticky bottom-0 z-10 transition-shadow hover:shadow-budapest-pink/20">
        <div className="w-14 h-14 bg-budapest-cream rounded-full flex items-center justify-center text-budapest-gold">
          <i className="fas fa-feather-pointed"></i>
        </div>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleTextTranslate()}
          placeholder="在此输入需要传译的内容..."
          className="flex-1 bg-transparent px-2 outline-none font-bold text-slate-700 placeholder:text-slate-300"
          disabled={loading || isLive}
        />
        <button 
          onClick={handleTextTranslate}
          disabled={!input.trim() || loading || isLive}
          className="w-14 h-14 bg-budapest-luxury text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-budapest-deepPink hover:scale-105 active:scale-95 disabled:opacity-20 transition-all"
        >
          <i className="fas fa-paper-plane"></i>
        </button>
      </div>

      <style>{`
        @keyframes voice-wave {
          0%, 100% { height: 10px; opacity: 0.3; }
          50% { height: 60px; opacity: 1; }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #D4AF37; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default DialogueTranslateView;