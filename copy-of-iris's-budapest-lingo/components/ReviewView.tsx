
import React, { useState, useMemo } from 'react';
import { Word } from '../types';

interface ReviewViewProps {
  words: Word[];
  onUpdateProgress: (id: string, delta: number) => void;
}

const ReviewView: React.FC<ReviewViewProps> = ({ words, onUpdateProgress }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const reviewPool = useMemo(() => {
    return [...words].sort((a, b) => a.progress - b.progress);
  }, [words]);

  const currentWord = reviewPool[currentIndex];

  const handleNext = (learned: boolean) => {
    onUpdateProgress(currentWord.id, learned ? 1 : -1);
    setShowAnswer(false);
    if (currentIndex < reviewPool.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  if (words.length === 0) {
    return (
      <div className="text-center py-20 flex flex-col items-center">
        <div className="w-24 h-24 bg-budapest-pink/20 rounded-full flex items-center justify-center text-budapest-darkPink text-4xl mb-6">
          <i className="fas fa-ghost"></i>
        </div>
        <h2 className="text-3xl font-bold text-budapest-darkPink serif">准备好开始了吗？</h2>
        <p className="text-slate-500 mt-2 font-medium">在生词本中收录些词汇，像装饰酒店房间一样。</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-xl mx-auto px-4">
      <header className="text-center mb-16">
        <h2 className="text-4xl font-bold text-budapest-darkPink serif mb-2">记忆实验室</h2>
        <div className="inline-block px-4 py-1 bg-budapest-blue/30 text-budapest-darkBlue rounded-full text-xs font-bold tracking-widest uppercase">
          进度：{currentIndex + 1} / {reviewPool.length}
        </div>
      </header>

      <div 
        className={`w-full bg-white rounded-[2rem] shadow-2xl p-10 border-4 border-budapest-pink/20 transition-all duration-700 relative overflow-hidden`}
        style={{ minHeight: '380px' }}
      >
        {/* Decorative corner */}
        <div className="absolute top-0 right-0 w-20 h-20 bg-budapest-pink/10 rounded-bl-full"></div>
        
        <div className="text-center flex flex-col items-center justify-center h-full relative z-10">
          {!showAnswer ? (
            <div className="animate-in fade-in duration-500">
              <h3 className="text-5xl font-extrabold text-slate-800 serif mb-6 tracking-tight">{currentWord.word}</h3>
              {currentWord.phonetic && <p className="text-budapest-darkPink font-mono text-lg mb-10 tracking-widest">{currentWord.phonetic}</p>}
              <button 
                onClick={() => setShowAnswer(true)}
                className="group mt-12 px-8 py-3 bg-budapest-blue/20 text-budapest-darkBlue rounded-full font-bold hover:bg-budapest-blue transition-all flex items-center gap-3 border-2 border-budapest-blue/50"
              >
                查看释义 <i className="fas fa-key group-hover:rotate-45 transition-transform"></i>
              </button>
            </div>
          ) : (
            <div className="animate-in zoom-in slide-in-from-bottom-4 duration-500 w-full">
              <p className="text-3xl text-slate-700 font-bold leading-relaxed mb-12 serif italic">"{currentWord.trans}"</p>
              <div className="flex gap-6 justify-center">
                <button 
                  onClick={() => handleNext(false)}
                  className="flex-1 px-8 py-4 rounded-2xl border-2 border-budapest-pink/50 text-budapest-darkPink font-black hover:bg-budapest-pink hover:text-white transition-all transform hover:-translate-y-1"
                >
                  暂未掌握
                </button>
                <button 
                  onClick={() => handleNext(true)}
                  className="flex-1 px-8 py-4 rounded-2xl bg-budapest-darkPink text-white font-black hover:shadow-lg shadow-budapest-pink/40 hover:-translate-y-1 transition-all"
                >
                  熟练掌握
                </button>
              </div>
            </div>
          )}
        </div>
        
        <div className="absolute bottom-4 left-0 w-full flex justify-center opacity-10 pointer-events-none">
          <i className="fas fa-crown text-6xl"></i>
        </div>
      </div>

      <div className="mt-12 w-full bg-budapest-pink/20 rounded-full h-3 p-0.5 border border-budapest-pink/30 shadow-inner">
        <div 
          className="bg-budapest-darkPink h-full rounded-full transition-all duration-1000 ease-out shadow-sm" 
          style={{ width: `${((currentIndex + 1) / reviewPool.length) * 100}%` }}
        />
      </div>
    </div>
  );
};

export default ReviewView;
