import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, X, Check, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Settings({ isOpen, onClose }: SettingsProps) {
  const [apiKey, setApiKey] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) setApiKey(savedKey);
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('gemini_api_key', apiKey);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#05070a]/90 backdrop-blur-xl">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-md bg-zinc-900/50 border border-white/10 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <SettingsIcon size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm uppercase tracking-wider">系统配置</h3>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest leading-tight">Advanced Engine Parameters</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-white transition-colors hover:bg-white/5"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                  Google Gemini API Key
                </label>
                <div className="relative group">
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="输入您的 API Key"
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-cyan-500 transition-all font-mono text-sm group-hover:border-white/20"
                  />
                  <div className="absolute right-4 top-3.5 text-slate-700 pointer-events-none group-focus-within:text-cyan-500/50 transition-colors">
                    <ShieldCheck size={18} />
                  </div>
                </div>
                <div className="flex gap-3 bg-cyan-500/5 p-4 rounded-xl border border-cyan-500/10">
                   <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/></svg>
                   </div>
                   <p className="text-[11px] text-cyan-400/80 leading-relaxed italic">
                    您的 Key 仅由本地浏览器沙盒托管，不会在任何外部服务器上留存。可至 <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-cyan-400 font-bold hover:underline">AI Studio</a> 注册。
                   </p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSave}
                  disabled={!apiKey}
                  className={cn(
                    "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-xl",
                    isSaved 
                      ? 'bg-green-500 text-white shadow-green-900/20' 
                      : 'bg-white text-black hover:bg-cyan-400 shadow-white/5'
                  )}
                >
                  {isSaved ? (
                    <>
                      <Check size={18} />
                      配置成功
                    </>
                  ) : (
                    '应用配置'
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
