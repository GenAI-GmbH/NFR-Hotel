export interface Blog {
  blogId: string;
  title: string;
  description: string;
  htmlContent: string;
  language: 'EN' | 'AR' | 'FR';
  category: string;

  imageUrl?: string | null;
  videoUrl?: string | null;

  metaTitle?: string | null;
  metaDescription?: string | null;
  metaKeywords?: string | null;

  blogStatus: 'DRAFT' | 'PUBLISHED';

  createdAt?: string | Date | null;
  updatedDate?: string | Date | null;   // ⬅️ add this (backend name)
  publishedAt?: string | Date | null;

  views?: number;
  author?: unknown;
  meta?: unknown;
}
