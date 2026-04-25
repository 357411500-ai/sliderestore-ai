import React from 'react';
import { AlertCircle, Info, Sparkles, Clipboard, ShieldCheck, HelpCircle, Layout } from 'lucide-react';
import { ReconstructedSlide } from '../types/slide';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface SidebarProps {
  slide: ReconstructedSlide | null;
  isProcessing: boolean;
  status: string;
}

export function Sidebar({ slide, isProcessing, status }: SidebarProps) {
  if (isProcessing) {
    return (
      <div className="w-[320px] flex flex-col gap-4 hidden lg:flex shrink-0 h-full overflow-y-auto custom-scrollbar pr-1">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col gap-4 animate-pulse">
           <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase flex items-center gap-2">
                <Sparkles size={14} className="text-cyan-400" />
                重建状态
              </span>
              <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 text-[10px] font-mono">PROCESSING</span>
           </div>
           
           <div className="space-y-4">
              <div className="space-y-2">
                 <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-500 w-2/3 animate-[shimmer_2s_infinite]"></div>
                 </div>
                 <p className="text-[10px] text-cyan-400/70 font-mono text-center tracking-widest">{status}</p>
              </div>
           </div>
        </div>
      </div>
    );
  }

  if (!slide) {
    return (
      <div className="w-[320px] flex flex-col gap-4 hidden lg:flex shrink-0">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center border-dashed">
          <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4 border border-white/10">
            <Info size={24} className="text-slate-600" />
          </div>
          <h3 className="text-xs font-bold text-white uppercase mb-2 leading-tight">准备就绪</h3>
          <p className="text-[10px] text-slate-500 leading-relaxed max-w-[200px]">
            上传 PPT 照片后，AI 将在此处生成详细的重建分析报告。
          </p>
        </div>
        
        <div className="p-4 bg-cyan-500/5 border border-cyan-500/20 rounded-xl">
           <div className="flex gap-3">
              <span className="text-lg">💡</span>
              <p className="text-[11px] text-cyan-400/80 leading-snug">
                 提示：若还原效果不理想，请尝试在“⚙️设置”中开启“结构化OCR深度分析”模式。
              </p>
           </div>
        </div>
      </div>
    );
  }

  const { report } = slide;

  const confidenceValue = report.confidence === 'high' ? 92 : report.confidence === 'medium' ? 65 : 30;
  const confidenceColor = {
    high: 'text-cyan-400',
    medium: 'text-amber-400',
    low: 'text-red-400'
  }[report.confidence] || 'text-slate-400';

  const barColor = {
    high: 'bg-cyan-500',
    medium: 'bg-amber-500',
    low: 'bg-red-500'
  }[report.confidence] || 'bg-slate-500';

  return (
    <div className="w-full lg:w-[320px] flex flex-col gap-4 shrink-0 h-full overflow-y-auto custom-scrollbar pr-1 pb-10">
      {/* Metadata Card */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
           <span className="text-xs font-bold text-white uppercase">重建报告</span>
           <span className="px-2 py-0.5 rounded bg-green-500/20 text-green-400 text-[10px] font-mono uppercase tracking-tighter">SUCCESS</span>
        </div>
        
        <div className="space-y-3">
           <div className="flex justify-between items-center">
              <span className="text-[11px] text-slate-400 italic">📄 页面信息</span>
              <span className="text-xs text-white uppercase">{report.pageInfo || '未识别'}</span>
           </div>
           <div className="flex justify-between items-center">
              <span className="text-[11px] text-slate-400 italic">🎨 还原版式</span>
              <span className="text-xs text-white capitalize">{slide.layout.replace('_', ' ')}</span>
           </div>
           <div className="flex justify-between items-center">
              <span className="text-[11px] text-slate-400 italic">✅ 还原置信度</span>
              <div className="flex items-center gap-2">
                 <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className={cn("h-full transition-all duration-1000", barColor)} style={{ width: `${confidenceValue}%` }}></div>
                 </div>
                 <span className={cn("text-[10px] font-mono", confidenceColor)}>{confidenceValue}%</span>
              </div>
           </div>
        </div>

        <div className="h-px bg-white/10 my-1"></div>

        <div>
           <p className="text-[10px] text-amber-400 font-bold uppercase flex items-center gap-1 mb-2">
              <AlertCircle size={12} />
              推断补全
           </p>
           <p className="text-[11px] leading-relaxed text-slate-400 italic">
              {report.inferred === '无' ? '全部内容均由图像直接提取，未进行语义推断。' : report.inferred}
           </p>
        </div>

        {report.unknown !== '无' && (
          <div>
             <p className="text-[10px] text-slate-500 font-bold uppercase mb-2 leading-none">无法识别区域</p>
             <p className="text-[11px] text-slate-500 italic leading-relaxed">{report.unknown}</p>
          </div>
        )}
      </div>

      {/* Generation Info */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white uppercase flex items-center gap-2">
            <Sparkles size={14} className="text-cyan-400" />
            重建状态
          </span>
          <span className="px-2 py-0.5 rounded bg-green-500/20 text-green-400 text-[10px] font-mono">STABLE</span>
        </div>
        <div className="space-y-3">
          <p className="text-[11px] text-slate-500 leading-relaxed">
            当前已生成 16:9 宽屏及 4:3 标准比例预览。您可以分别下载对应的图片文件。
          </p>
        </div>
      </div>

      {/* Hint */}
      <div className="p-4 bg-cyan-500/5 border border-cyan-500/20 rounded-xl">
         <div className="flex gap-3">
            <span className="text-lg">💡</span>
            <p className="text-[11px] text-cyan-400/80 leading-snug">
               提示：若还原效果不理想，请尝试在“⚙️设置”中开启“结构化OCR深度分析”模式。
            </p>
         </div>
      </div>
    </div>
  );
}
