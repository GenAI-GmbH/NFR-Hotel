import { BlogStatus } from "src/app/enum/blog-enum/blog";

// What your components use
export interface Blog {
  blogId: string;
  title: string;
  htmlContent: string;
  description: string;
  imageUrl?: string | null;
  category?: string | null;
  blogStatus: BlogStatus;
  language: string;
  createdAt: Date;       // <— Date
  updatedAt: Date;       // <— Date
}


// What backend sends
export interface BlogApi {
  blogId: string;               // UUID
  title: string;
  htmlContent: string;
  description: string;
  imageUrl?: string | null;
  category?: string | null;
  blogStatus: BlogStatus;       // 'PUBLISHED'|'DRAFT'
  language: string;
  createdAt: number[] | string; // e.g. [y, m, d, h, mi, s, ns]
  updatedDate: number[] | string;
}
