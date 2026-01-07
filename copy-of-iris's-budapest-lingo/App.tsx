
import React, { useState, useEffect, useCallback } from 'react';
import { AppTab, Word, Message } from './types';
import Sidebar from './components/Sidebar';
import DictionaryView from './components/DictionaryView';
import ChatView from './components/ChatView';
import ReviewView from './components/ReviewView';
import SettingsView from './components/SettingsView';
import TranslationViews from './components/TranslationViews';
import TVLearningView from './components/TVLearningView';
import ImmersionReader from './components/ImmersionReader';
import PhoneticsView from './components/PhoneticsView';
import PhonographView from './components/PhonographView';
import DialogueTranslateView from './components/DialogueTranslateView';
import { gemini } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.Dictionary);
  const [words, setWords] = useState<Word[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [targetLang, setTargetLang] = useState<'English' | 'Spanish'>('English');

  useEffect(() => {
    const savedWords = localStorage.getItem('iris_english_words');
    if (savedWords) setWords(JSON.parse(savedWords));
  }, []);

  const saveWords = useCallback((newWords: Word[]) => {
    setWords(newWords);
    localStorage.setItem('iris_english_words', JSON.stringify(newWords));
  }, []);

  const addWord = async (wordText: string) => {
    setIsLoading(true);
    try {
      const data = await gemini.analyzeWord(wordText, targetLang);
      const newWord: Word = {
        id: Date.now().toString(),
        word: wordText,
        trans: data.translation,
        phonetic: data.phonetic,
        rootAnalysis: data.rootAnalysis,
        progress: 0,
        lastReviewed: Date.now(),
        tags: ['AI 添加', targetLang === 'English' ? '数字营销' : 'Marketing Digital']
      };
      saveWords([newWord, ...words]);
    } catch (error) {
      console.error("AI分析失败");
    } finally {
      setIsLoading(false);
    }
  };

  const updateWordMnemonic = async (id: string) => {
    const wordObj = words.find(w => w.id === id);
    if (!wordObj) return;
    
    setIsLoading(true);
    try {
      const base64 = await gemini.generateMnemonicImage(wordObj.word, wordObj.trans);
      if (base64) {
        saveWords(words.map(w => w.id === id ? { ...w, mnemonicImage: base64 } : w));
      }
    } catch (error) {
      alert("AI 画师暂时休息了，请稍后再试。");
    } finally {
      setIsLoading(false);
    }
  };

  const removeWord = (id: string) => {
    if(confirm('确定要删除吗？')) {
      saveWords(words.filter(w => w.id !== id));
    }
  };

  const updateProgress = (id: string, delta: number) => {
    saveWords(words.map(w => w.id === id ? { ...w, progress: Math.min(5, Math.max(0, w.progress + delta)), lastReviewed: Date.now() } : w));
  };

  const updateTags = (id: string, tags: string[]) => {
    saveWords(words.map(w => w.id === id ? { ...w, tags } : w));
  };

  return (
    <div className="flex flex-col md:flex-row h-screen overflow-hidden bg-budapest-cream/30">
      <div className="flex flex-col">
        <div className="p-4 bg-white/40 backdrop-blur-md border-b md:border-r border-budapest-gold/20 flex justify-center md:justify-start">
          <div className="bg-budapest-luxury/5 p-1 rounded-full flex gap-1 gold-border">
            <button 
              onClick={() => setTargetLang('English')}
              className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase transition-all ${targetLang === 'English' ? 'bg-budapest-luxury text-white shadow-lg' : 'text-budapest-luxury/50 hover:text-budapest-luxury'}`}
            >EN</button>
            <button 
              onClick={() => setTargetLang('Spanish')}
              className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase transition-all ${targetLang === 'Spanish' ? 'bg-budapest-luxury text-white shadow-lg' : 'text-budapest-luxury/50 hover:text-budapest-luxury'}`}
            >ES</button>
          </div>
        </div>
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
      
      <main className="flex-1 relative overflow-y-auto">
        <div className="max-w-5xl mx-auto p-4 md:p-8 h-full">
          {activeTab === AppTab.Dictionary && (
            <DictionaryView 
              words={words} 
              onAdd={addWord} 
              onDelete={removeWord} 
              onUpdateTags={updateTags} 
              onImport={saveWords} 
              onGenerateMnemonic={updateWordMnemonic}
              isLoading={isLoading} 
            />
          )}
          {activeTab === AppTab.ImmersionReader && <ImmersionReader onAddWord={addWord} targetLang={targetLang} />}
          {activeTab === AppTab.Phonograph && <PhonographView words={words} targetLang={targetLang} />}
          {activeTab === AppTab.AIConversation && <ChatView targetLang={targetLang} />}
          {activeTab === AppTab.Review && <ReviewView words={words} onUpdateProgress={updateProgress} />}
          {activeTab === AppTab.Phonetics && <PhoneticsView />}
          {activeTab === AppTab.PhotoTranslate && <TranslationViews mode="photo" targetLang={targetLang} />}
          {activeTab === AppTab.DialogueTranslate && <DialogueTranslateView targetLang={targetLang} />}
          {activeTab === AppTab.TVLearning && <TVLearningView targetLang={targetLang} />}
          {activeTab === AppTab.Settings && <SettingsView words={words} onImport={saveWords} />}
        </div>
      </main>
    </div>
  );
};

export default App;
