export type SlideLayout = 'title_page' | 'content' | 'two_column' | 'image_text' | 'chart' | 'table';

export interface SlideElement {
  type: 'text' | 'list' | 'image' | 'chart' | 'table' | 'formula';
  content: string | string[] | any;
  title?: string;
  level?: number;
  confidence?: 'high' | 'medium' | 'low';
}

export interface SlideStyle {
  bgColor: string;
  textColor: string;
  accentColor: string;
  theme: 'minimal' | 'modern' | 'corporate' | 'academic';
  aspectRatio: '16:9' | '4:3';
}

export interface SlideReport {
  pageInfo?: string;
  layout: string;
  confidence: 'high' | 'medium' | 'low';
  inferred: string;
  unknown: string;
}

export interface ReconstructedSlide {
  id: string;
  title: string;
  subtitle?: string;
  layout: SlideLayout;
  elements: SlideElement[];
  style: SlideStyle;
  report: SlideReport;
}
