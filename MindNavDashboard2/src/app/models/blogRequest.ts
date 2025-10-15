export interface BlogRequest {
  title: string;
  description: string;
  htmlContent: string;
  category: string;
  language: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords: string;
  blogStatus?: 'DRAFT' | 'PUBLISHED'; // add this if backend uses it
  // authorId?: string; // remove if backend no longer needs it
}
