export interface Blog {
  id: number;
  title: string;
  content: string;
  category: string;
  coverImage: string;
  createdAt: Date;
  updatedAt: Date;
  status: 'published' | 'draft';
}
