import React, { useState, useCallback, useRef } from 'react';
import { 
  Camera, 
  Upload, 
  Smartphone, 
  ChevronRight, 
  Download, 
  Settings as SettingsIcon, 
  History,
  Info,
  Maximize2,
  Share2,
  Trash2,
  Layout,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toPng } from 'html-to-image';
import { SlideRenderer } from './components/SlideRenderer';
import { Sidebar } from './components/Sidebar';
import { Settings } from './components/Settings';
import { reconstructSlideFromImage } from './lib/gemini';
import { ReconstructedSlide } from './types/slide';
import { cn } from './lib/utils';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<ReconstructedSlide | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [history, setHistory] = useState<ReconstructedSlide[]>([]);
  const slideRef169 = useRef<HTMLDivElement>(null);
  const slideRef43 = useRef<HTMLDivElement>(null);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFile(selectedFile);
    }
  };

  const handleFile = async (selectedFile: File) => {
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onload = (e) => setPreviewUrl(e.target?.result as string);
    reader.readAsDataURL(selectedFile);
    
    // Auto start process
    await processImage(selectedFile);
  };

  const processImage = async (imgFile: File) => {
    setIsProcessing(true);
    setStatus('正在进行边缘检测与内容提取...');
    
    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(imgFile);
      });
      
      const base64 = await base64Promise;
      
      setStatus('正在分析版式与视觉风格...');
      const slide = await reconstructSlideFromImage(base64);
      
      setStatus('完成内容重建与补全。');
      setResult(slide);
      setHistory(prev => [slide, ...prev.slice(0, 9)]);
    } catch (err: any) {
      console.error(err);
      alert(err.message || '还原失败，请检查 API Key 后重试。');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadSlide = async (ref: React.RefObject<HTMLDivElement | null>, ratio: string) => {
    if (ref.current) {
      try {
        const dataUrl = await toPng(ref.current, { quality: 0.95 });
        const link = document.createElement('a');
        link.download = `slide-${ratio}-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error("Download failed", err);
      }
    }
  };

  const reset = () => {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setIsProcessing(false);
  };

  return (
    <div className="flex h-screen bg-[#05070a] text-slate-300 font-sans selection:bg-cyan-500/30 overflow-hidden flex-col">
      <Settings isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

      {/* Header */}
      <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-black/40 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <Camera size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white leading-tight">
              PPT像素还原专家 <span className="text-cyan-400 font-mono text-xs ml-2 opacity-70">V2.4 PRO</span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-500">Advanced AI Slide Reconstruction Engine</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-xs font-medium">
            批处理模式
          </button>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all"
          >
            <SettingsIcon size={18} className="text-slate-400" />
          </button>
          <div className="h-8 w-px bg-white/10 mx-2 hidden sm:block"></div>
          <button 
            onClick={reset}
            className="hidden sm:block bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-5 py-2 rounded-full text-sm transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] active:scale-95"
          >
            上传新照片
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden p-6 gap-6 min-h-0">
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <AnimatePresence mode="wait">
            {!previewUrl ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full flex flex-col items-center justify-center max-w-4xl mx-auto w-full"
              >
                <div className="mb-12 text-center">
                  <h1 className="text-4xl lg:text-5xl font-black mb-4 bg-gradient-to-r from-white to-slate-500 bg-clip-text text-transparent leading-tight">
                    还原每一处细节，重建专业的课件
                  </h1>
                  <p className="text-slate-500 text-lg">
                    上传课堂拍摄的 PPT 照片，AI 会自动将其转换为高质量的数字幻灯片。
                  </p>
                </div>

                <div 
                  className="w-full aspect-[21/9] border border-white/10 rounded-3xl flex flex-col items-center justify-center gap-6 group hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all cursor-pointer relative overflow-hidden bg-white/5"
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="w-16 h-16 bg-black/40 rounded-2xl flex items-center justify-center text-slate-500 group-hover:text-cyan-400 group-hover:scale-110 transition-all border border-white/10 group-hover:border-cyan-500/50 shadow-xl">
                    <Upload size={32} />
                  </div>
                  <div className="text-center relative z-10">
                    <p className="text-white font-medium text-lg">点击或拖拽上传照片</p>
                    <p className="text-slate-500 text-sm mt-1">支持 JPG, PNG, WEBP 文件</p>
                  </div>
                  <input 
                    type="file" 
                    id="file-upload" 
                    className="hidden" 
                    accept="image/*"
                    onChange={onFileChange}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 w-full">
                  <Feature 
                    icon={<Smartphone size={20} className="text-emerald-400" />}
                    title="课堂直拍优化"
                    desc="自动纠正透视畸变，过滤眩光与干扰项"
                  />
                  <Feature 
                    icon={<Layout size={20} className="text-cyan-400" />}
                    title="原生版式重建"
                    desc="智能识别层级、图表与表格，恢复专业排版"
                  />
                  <Feature 
                    icon={<Download size={20} className="text-purple-400" />}
                    title="高清导出"
                    desc="一键导出 16:9 标准比例的高清数字图片"
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col gap-6"
              >
                <div className="flex-1 flex flex-col gap-4 overflow-hidden">
                  <div className="flex-1 relative group bg-black/40 border border-white/10 rounded-2xl overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center p-8">
                       <div className="relative group/original">
                          <img 
                            src={previewUrl} 
                            className="max-h-full max-w-full rounded shadow-2xl opacity-60 grayscale-[0.2]" 
                            alt="Original" 
                          />
                          {isProcessing && (
                            <div className="absolute top-1/4 left-0 w-full h-[2px] bg-cyan-400 shadow-[0_0_15px_#22d3ee] z-10 animate-pulse" />
                          )}
                          <div className="absolute bottom-4 left-4">
                            <span className="bg-black/60 backdrop-blur px-3 py-1 rounded text-[10px] text-slate-400 border border-white/10">
                              原始输入: {file?.name} ({Math.round((file?.size || 0) / 1024)}KB)
                            </span>
                          </div>
                          {isProcessing && (
                             <div className="absolute inset-0 flex items-center justify-center">
                                <span className="px-4 py-2 bg-black/80 rounded-full text-xs font-mono text-cyan-400 border border-cyan-500/50">
                                  {status.length > 20 ? status.substring(0, 15) + '...' : status} 88%
                                </span>
                             </div>
                          )}
                       </div>
                    </div>
                  </div>

                  <div className="flex-1 space-y-8 overflow-y-auto custom-scrollbar pr-2 pb-12">
                    <AnimatePresence mode="wait">
                      {isProcessing ? (
                        <div className="w-full aspect-video flex flex-col items-center justify-center gap-4 bg-slate-900/50 border border-cyan-500/30 rounded-2xl">
                           <div className="w-12 h-12 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
                           <p className="text-xs text-cyan-400 font-mono tracking-widest">{status}</p>
                        </div>
                      ) : result ? (
                        <div className="grid grid-cols-1 gap-12">
                          {/* 16:9 Version */}
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="space-y-4"
                          >
                            <div className="flex items-center justify-between px-2">
                              <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">16:9 Widescreen Standard</span>
                              <button 
                                onClick={() => downloadSlide(slideRef169, '16-9')}
                                className="px-4 py-1.5 bg-cyan-500 text-black text-[10px] font-black rounded-lg hover:bg-cyan-400 transition-all flex items-center gap-2 active:scale-95"
                              >
                                <Download size={12} />
                                导出 16:9
                              </button>
                            </div>
                            <div className="border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                              <div ref={slideRef169}>
                                <SlideRenderer slide={result} aspectRatio="16:9" />
                              </div>
                            </div>
                          </motion.div>

                          {/* 4:3 Version */}
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="space-y-4"
                          >
                            <div className="flex items-center justify-between px-2">
                              <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">4:3 Classic Standard</span>
                              <button 
                                onClick={() => downloadSlide(slideRef43, '4-3')}
                                className="px-4 py-1.5 bg-white text-black text-[10px] font-black rounded-lg hover:bg-slate-200 transition-all flex items-center gap-2 active:scale-95"
                              >
                                <Download size={12} />
                                导出 4:3
                              </button>
                            </div>
                            <div className="max-w-3xl mx-auto border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                              <div ref={slideRef43}>
                                <SlideRenderer slide={result} aspectRatio="4:3" />
                              </div>
                            </div>
                          </motion.div>
                        </div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex items-center justify-between p-4 bg-black/40 border-t border-white/10 rounded-b-2xl shrink-0">
                  <button 
                    onClick={reset}
                    className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white transition-colors text-sm"
                  >
                    <Trash2 size={16} />
                    <span>废弃并上传新照片</span>
                  </button>

                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => previewUrl && processImage(file!)}
                      disabled={isProcessing}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-sm font-medium"
                    >
                      <RefreshCw size={14} className={isProcessing ? 'animate-spin' : ''} />
                      重新构建
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Sidebar slide={result} isProcessing={isProcessing} status={status} />
      </div>

      {/* Footer Status Bar */}
      <footer className="h-8 bg-black/60 border-t border-white/5 flex items-center justify-between px-6 text-[10px] font-mono text-slate-500 shrink-0">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className={cn("w-1.5 h-1.5 rounded-full", isProcessing ? "bg-amber-500 animate-pulse" : "bg-green-500")}></span> 
            {isProcessing ? 'PROCESSING' : 'ENGINE READY'}
          </span>
          <span className="hidden sm:inline">LATENCY: 142ms</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline">STORAGE: 12.4GB FREE</span>
          <span className="text-slate-400">© 2024 SLIDERESTORE AI LABS</span>
        </div>
      </footer>
    </div>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group">
      <div className="mb-4 transition-transform group-hover:scale-110">{icon}</div>
      <h3 className="font-bold text-white mb-1">{title}</h3>
      <p className="text-[11px] text-slate-500 leading-relaxed">{desc}</p>
    </div>
  );
}
