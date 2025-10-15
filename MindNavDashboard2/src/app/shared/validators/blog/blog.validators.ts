import { BlogRequest } from '../../../models/blogRequest';
import {
  sanitizeBlogFields,
  isBlogEffectivelyEmpty,
  validateTitleByLang,
  validateHtmlByLang,
  validateDescriptionByLang,
  validateCategoryByLang,
  validateMetaTitleByLang,
  validateMetaDescriptionByLang,
  validateMetaKeywordsByLang,
} from './blog-field.validators';


type LangCode = 'EN' | 'AR' | 'FR';


/** Sanitize one blog (collapse/trim spaces, NFC) */
export function sanitizeBlog(blog: BlogRequest): BlogRequest {
  return sanitizeBlogFields(blog);
}

/** Is blog empty after sanitization? */
export function isBlogEmpty(blog: BlogRequest): boolean {
  return isBlogEffectivelyEmpty(blog);
}

/** Validate one blog; returns a list of error messages */
export function validateBlog(blog: BlogRequest, langLabel: string): string[] {
  const b = sanitizeBlog(blog);

  // We assume blog.language is 'EN' | 'AR' | 'FR'
  const langCode = b.language as LangCode;

  return [
    ...validateTitleByLang(b.title, langCode, langLabel, 5),
    ...validateHtmlByLang(b.htmlContent, langCode, langLabel, 20),
    ...validateDescriptionByLang(b.description, langCode, langLabel, 10), // required for ALL
    ...validateCategoryByLang(b.category, langCode, langLabel, 2),
    ...validateMetaTitleByLang(b.metaTitle, langCode, langLabel, 60),     // required for ALL
    ...validateMetaDescriptionByLang(b.metaDescription, langCode, langLabel, 160), // required for ALL
    ...validateMetaKeywordsByLang(b.metaKeywords, langCode, langLabel, 20),     
  ];
}