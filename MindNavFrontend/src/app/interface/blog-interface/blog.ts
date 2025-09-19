import { BlogStatus } from "src/app/enum/blog-enum/blog";

export interface Blog {
  id: number;
  title: string;
  content: string;
  coverImage?: string | null;
  category?: string | null;
  status: BlogStatus;          // e.g. 'PUBLISHED'
  createdAt: string;           // ISO string from backend
  updatedAt: string;           // ISO string from backend
}