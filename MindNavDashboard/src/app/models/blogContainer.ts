import { Blog } from "./blog";


export interface BlogContainer {
  blogContainerId: string;
  blogTranslations: Blog[];
}


export interface ExtendedBlogContainer extends BlogContainer {
  titleEN: string;
  titleAR: string;
  viewsEN: number;
  viewsAR: number;
  createdDate: string;
}
