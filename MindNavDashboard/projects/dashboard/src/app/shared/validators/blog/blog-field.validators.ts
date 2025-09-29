import { BlogRequest } from "../../../models/blogRequest";

/** ---------- utils ---------- */
const trim = (v?: string) => (v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const stripHtml = (v?: string) => trim((v ?? '').replace(/<[^>]+>/g, ''));

// Script tests
const HAS_LATIN_LETTER  = /\p{Script=Latin}/u;
const HAS_ARABIC_LETTER = /\p{Script=Arabic}/u;

// Unicode-aware; requires the `u` flag (and TS target ES2018+)

// EN/FR: Latin letters, digits, whitespace, and common punctuation
const LATIN_ALLOWED =
  /^[\p{Script=Latin}\p{Nd}\s.,'’&()«»“”":;!?-]+$/u;

// AR: Arabic letters, digits, whitespace, common punctuation + Arabic comma/semicolon/question
const ARABIC_ALLOWED =
  /^[\p{Script=Arabic}\p{Nd}\s.,'’&()،؛؟:!-]+$/u;


// Split keywords by comma (,) or Arabic comma (،)
const KEYWORD_SPLIT = /\s*[,\u060C]\s*/g;

type LangCode = 'EN' | 'AR' | 'FR';

function byLang(lang: LangCode) {
  return lang === 'AR'
    ? { allowed: ARABIC_ALLOWED, hasLetter: HAS_ARABIC_LETTER, label: 'Arabic' }
    : { allowed: LATIN_ALLOWED,  hasLetter: HAS_LATIN_LETTER,  label: 'Latin'  }; // EN & FR → Latin
}

/** ---------- field validators ---------- */

/** Title: required (min), must include letters for that script, only allowed chars */
export function validateTitleByLang(
  title: string | undefined,
  langCode: LangCode,
  langLabel: string,
  min = 5
): string[] {
  const t = trim(title);
  const { allowed, hasLetter, label } = byLang(langCode);
  const errors: string[] = [];
  if (!t) errors.push(`${langLabel} Title is required.`);
  if (t && t.length < min) errors.push(`${langLabel} Title must be at least ${min} characters.`);
  if (t && !hasLetter.test(t)) errors.push(`${langLabel} Title must include ${label} letters.`);
  if (t && !allowed.test(t)) errors.push(`${langLabel} Title contains invalid characters.`);
  return errors;
}

/** HTML Content: required (min), must include at least one script letter in plain text */
export function validateHtmlByLang(
  htmlContent: string | undefined,
  langCode: LangCode,
  langLabel: string,
  min = 20
): string[] {
  const text = stripHtml(htmlContent);
  const { hasLetter, label } = byLang(langCode);
  const errors: string[] = [];
  if (!text) errors.push(`${langLabel} HTML Content is required.`);
  if (text && text.length < min) errors.push(`${langLabel} HTML Content must be at least ${min} characters.`);
  if (text && !hasLetter.test(text)) errors.push(`${langLabel} Content must include ${label} letters (not numbers only).`);
  return errors;
}

/** Description: REQUIRED for all languages; min & must include letters for that script */
export function validateDescriptionByLang(
  description: string | undefined,
  langCode: LangCode,
  langLabel: string,
  min = 10
): string[] {
  const d = trim(description);
  const { allowed, hasLetter, label } = byLang(langCode);
  const errors: string[] = [];
  if (!d) errors.push(`${langLabel} Description is required.`);
  if (d && d.length < min) errors.push(`${langLabel} Description must be at least ${min} characters.`);
  if (d && !hasLetter.test(d)) errors.push(`${langLabel} Description must include ${label} letters.`);
  if (d && !allowed.test(d)) errors.push(`${langLabel} Description contains invalid characters.`);
  return errors;
}

/** Category: REQUIRED; min; must include letters; only allowed chars */
export function validateCategoryByLang(
  category: string | undefined,
  langCode: LangCode,
  langLabel: string,
  min = 2
): string[] {
  const c = trim(category);
  const { allowed, hasLetter, label } = byLang(langCode);
  const errors: string[] = [];
  if (!c) errors.push(`${langLabel} Category is required.`);
  if (c && c.length < min) errors.push(`${langLabel} Category must be at least ${min} characters.`);
  if (c && !hasLetter.test(c)) errors.push(`${langLabel} Category must include ${label} letters.`);
  if (c && !allowed.test(c)) errors.push(`${langLabel} Category contains invalid characters.`);
  return errors;
}

/** Meta Title: REQUIRED for all; <= max; letters & allowed chars */
export function validateMetaTitleByLang(
  metaTitle: string | undefined,
  langCode: LangCode,
  langLabel: string,
  max = 60
): string[] {
  const t = trim(metaTitle);
  const { allowed, hasLetter, label } = byLang(langCode);
  const errors: string[] = [];
  if (!t) return [`${langLabel} Meta title is required.`];
  if (t.length > max) errors.push(`${langLabel} Meta title cannot exceed ${max} characters.`);
  if (!hasLetter.test(t)) errors.push(`${langLabel} Meta title must include ${label} letters.`);
  if (!allowed.test(t)) errors.push(`${langLabel} Meta title contains invalid characters.`);
  return errors;
}

/** Meta Description: REQUIRED for all; <= max; allowed chars; letters suggested */
export function validateMetaDescriptionByLang(
  metaDescription: string | undefined,
  langCode: LangCode,
  langLabel: string,
  max = 160
): string[] {
  const d = trim(metaDescription);
  const { allowed, hasLetter, label } = byLang(langCode);
  const errors: string[] = [];
  if (!d) return [`${langLabel} Meta description is required.`];
  if (d.length > max) errors.push(`${langLabel} Meta description cannot exceed ${max} characters.`);
  if (!hasLetter.test(d)) errors.push(`${langLabel} Meta description should include ${label} letters.`);
  if (!allowed.test(d)) errors.push(`${langLabel} Meta description contains invalid characters.`);
  return errors;
}

/** Meta Keywords: REQUIRED for all; must have at least one valid token */
export function validateMetaKeywordsByLang(
  keywords: string | undefined,
  langCode: LangCode,
  langLabel: string,
  maxTokens = 20
): string[] {
  const k = trim(keywords);
  const { allowed, hasLetter, label } = byLang(langCode);

  const errors: string[] = [];
  if (!k) {
    errors.push(`${langLabel} Meta keywords are required.`);
    return errors;
  }

  const tokens = k.split(KEYWORD_SPLIT).map(trim).filter(Boolean);
  if (tokens.length > maxTokens) {
    errors.push(`${langLabel} Meta keywords exceed maximum of ${maxTokens} entries.`);
    return errors;
  }

  const bad: string[] = [];
  for (const tok of tokens) {
    if (tok.length < 2 || !hasLetter.test(tok) || !allowed.test(tok)) {
      bad.push(tok);
    }
  }
  if (bad.length) {
    const sample = bad.slice(0, 5).join('", "');
    errors.push(`${langLabel} Meta keywords contain invalid token(s): "${sample}"`);
  }
  return errors;
}


/** ---------- sanitize / emptiness ---------- */
export function sanitizeBlogFields(blog: BlogRequest): BlogRequest {
  return {
    ...blog,
    title: trim(blog.title),
    description: trim(blog.description),
    htmlContent: trim(blog.htmlContent),
    category: trim(blog.category),
    metaTitle: trim(blog.metaTitle),
    metaDescription: trim(blog.metaDescription),
    metaKeywords: trim(blog.metaKeywords),
  };
}

export function isBlogEffectivelyEmpty(blog: BlogRequest): boolean {
  const b = sanitizeBlogFields(blog);
  return !b.title && !b.description && !b.htmlContent && !b.category && !b.metaTitle && !b.metaDescription && !b.metaKeywords;
}


/** Media: require at least one image */
export function validateMedia(imageFile?: File | null, videoFile?: File | null): string[] {
  const errors: string[] = [];
  if (!imageFile) {
    errors.push("A featured image is required.");
  }
  // If you also want to force video, uncomment this:
  if (!videoFile) {
    errors.push("A featured video is required.");
  }
  return errors;
}



