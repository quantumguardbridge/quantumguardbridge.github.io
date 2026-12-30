import type { ArticleBody, ArticleMeta } from './types';

// Used unless DRAFTS=1, so unapproved text never reaches a published build.
export const drafts: ArticleMeta[] = [];
export const draftBodies: Record<string, ArticleBody> = {};
