import React, { useMemo } from 'react';
import { ReconstructedSlide, SlideElement } from '../types/slide';
import { cn } from '../lib/utils';

interface SlideRendererProps {
  slide: ReconstructedSlide;
  id?: string;
  aspectRatio?: '16:9' | '4:3';
}

export function SlideRenderer({ slide, id, aspectRatio }: SlideRendererProps) {
  const { style, layout, title, subtitle, elements } = slide;

  const targetRatio = aspectRatio || style.aspectRatio;
  const aspectRatioClass = targetRatio === '4:3' ? 'aspect-[4/3]' : 'aspect-video';

  const renderElement = (element: SlideElement, index: number) => {
    switch (element.type) {
      case 'text':
        return (
          <div key={index} className="mb-6 text-justify leading-relaxed text-slate-700">
            {element.content as string}
          </div>
        );
      case 'list':
        return (
          <ul key={index} className="list-none mb-6 space-y-4">
            {(element.content as string[]).map((item, i) => (
              <li key={i} className="flex items-start gap-4">
                <span 
                  className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5"
                  style={{ backgroundColor: `${style.accentColor}20`, color: style.accentColor }} 
                >
                  {i + 1}
                </span>
                <span className="text-slate-700 leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        );
      case 'table':
        const rows = element.content as any[];
        if (!rows || rows.length === 0) return null;
        const keys = Object.keys(rows[0]);
        return (
          <div key={index} className="overflow-x-auto my-6 border border-slate-200 rounded-xl bg-slate-50/50">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/80">
                  {keys.map(k => <th key={k} className="p-4 border-b border-slate-200 font-bold text-slate-800 text-sm whitespace-nowrap">{k}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className="hover:bg-white/60 transition-colors">
                    {keys.map(k => <td key={k} className="p-4 border-b border-slate-100 text-slate-600 text-sm">{row[k]}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'formula':
        return (
          <div key={index} className="my-8 text-center font-serif text-3xl italic bg-slate-50 p-10 rounded-2xl border-2 border-dashed border-slate-200 text-slate-800">
            {element.content as string}
          </div>
        );
      default:
        return <div key={index} className="text-slate-400 italic text-sm">[Unsupported Element: {element.type}]</div>;
    }
  };

  const layoutContent = useMemo(() => {
    switch (layout) {
      case 'title_page':
        return (
          <div className="h-full flex flex-col items-start justify-center p-20">
            <div 
              className="w-16 h-16 rounded-2xl mb-10 flex items-center justify-center shadow-xl rotate-[-3deg]"
              style={{ backgroundColor: style.accentColor }}
            >
              <div className="w-8 h-1 bg-white rounded-full opacity-40" />
            </div>
            <h1 className="text-6xl font-black mb-6 tracking-tight leading-[1.1] text-slate-900 drop-shadow-sm">{title}</h1>
            {subtitle && (
              <div className="flex items-center gap-4">
                 <div className="w-12 h-0.5 bg-slate-200" />
                 <h2 className="text-2xl font-medium text-slate-400 tracking-tight">{subtitle}</h2>
              </div>
            )}
          </div>
        );
      default:
        return (
          <div className="p-16 h-full flex flex-col">
            <header className="mb-12 border-l-[12px] pl-6 transition-all" style={{ borderLeftColor: style.accentColor }}>
               <h1 className="text-4xl font-black tracking-tight text-slate-900 leading-tight mb-1">{title}</h1>
               <p className="text-xs uppercase tracking-[0.2em] font-bold text-slate-400">{subtitle || 'Slide Content Section'}</p>
            </header>
            
            <div className={cn(
              "flex-1 overflow-y-auto pr-6 custom-scrollbar-ppt",
              layout === 'two_column' ? 'grid grid-cols-2 gap-12' : 'space-y-2'
            )}>
              {layout === 'two_column' ? (
                <>
                  <div className="space-y-2">{elements.slice(0, Math.ceil(elements.length / 2)).map(renderElement)}</div>
                  <div className="space-y-2">{elements.slice(Math.ceil(elements.length / 2)).map(renderElement)}</div>
                </>
              ) : (
                elements.map(renderElement)
              )}
            </div>

            <footer className="mt-auto flex justify-between items-center pt-8 border-t border-slate-100 text-[10px] text-slate-400 uppercase tracking-widest font-bold">
               <span>SLIDERESTORE RECONSTRUCTION / {slide.report.pageInfo || 'PAGE --'}</span>
               <div className="flex items-center gap-2">
                  <div className="w-8 h-px bg-slate-200" />
                  <span>{slide.report.pageInfo || 'PAGE --'}</span>
               </div>
            </footer>
          </div>
        );
    }
  }, [layout, title, subtitle, elements, style.accentColor, slide.report.pageInfo]);

  return (
    <div 
      id={id}
      className={cn(
        "relative overflow-hidden select-none",
        aspectRatioClass
      )}
      style={{
        backgroundColor: style.bgColor || '#ffffff',
        color: style.textColor || '#000000',
        fontFamily: style.theme === 'academic' ? 'var(--font-serif)' : 'var(--font-sans)',
      }}
    >
      {/* Visual Header Decoration */}
      <div 
        className="absolute top-0 left-0 w-full h-1" 
        style={{ backgroundColor: style.accentColor }} 
      />
      
      {/* Brand Watermark */}
      <div className="absolute top-8 right-8 text-[10px] font-mono text-slate-300 pointer-events-none opacity-40">
        SR-AI ARCHIVE
      </div>

      {layoutContent}
    </div>
  );
}
