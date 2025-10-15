export interface Blog {
  blogId: string;
  title: string;
  description: string;
  htmlContent: string;
  language: 'EN' | 'AR' | 'FR';
  category: string;

  imageUrl?: string | null;
  videoUrl?: string | null;


  blogStatus: 'DRAFT' | 'PUBLISHED';

  createdAt?: string | Date | null;
  updatedDate?: string | Date | null;   // ⬅️ add this (backend name)
  publishedAt?: string | Date | null;

  meta?: { id: string; title?: string; description?: string; keywords?: string };

  // flattened (optional)
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;

  views?: number;
  author?: unknown;


  containerId?: string | null;
}
