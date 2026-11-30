export type StoryTemplateType =
  | 'standard'
  | 'field-report'
  | 'investigation'
  | 'explainer'
  | 'photo-essay';

export type WorkflowStatus =
  | 'IDEA'
  | 'PITCH'
  | 'ASSIGNED'
  | 'REPORTING'
  | 'DRAFT'
  | 'FACT CHECK'
  | 'EDITOR'
  | 'LEGAL REVIEW'
  | 'SEO'
  | 'COPY EDIT'
  | 'SCHEDULE'
  | 'PUBLISHED'
  | 'DISTRIBUTED'
  | 'MONITORED';

export const SRS_CATEGORIES: string[] = [
  'Field Reports',
  'Habitats',
  'Wildlife',
  'Investigations',
  'Climate',
  'Rivers & Water',
  'Forests & Biodiversity',
  'People & Environment',
  'Science & Solutions',
  'Photo Essays',
  'Explainers',
  'Field Notes',
  'News',
];

export const WORKFLOW_STATUSES: WorkflowStatus[] = [
  'IDEA',
  'PITCH',
  'ASSIGNED',
  'REPORTING',
  'DRAFT',
  'FACT CHECK',
  'EDITOR',
  'LEGAL REVIEW',
  'SEO',
  'COPY EDIT',
  'SCHEDULE',
  'PUBLISHED',
  'DISTRIBUTED',
  'MONITORED',
];

export interface ArticleSrsMeta {
  templateType: StoryTemplateType;
  dek: string;
  subcategory: string;
  species: string;
  topics: string;
  imageCredit: string;
  caption: string;
  videoUrl: string;
  keyFindings: string[];
  sources: string;
  methodology: string;
  workflowStatus: WorkflowStatus;
  seoTitle: string;
  metaDescription: string;
}

export const DEFAULT_SRS_META: ArticleSrsMeta = {
  templateType: 'standard',
  dek: '',
  subcategory: '',
  species: '',
  topics: '',
  imageCredit: '',
  caption: '',
  videoUrl: '',
  keyFindings: [],
  sources: '',
  methodology: '',
  workflowStatus: 'DRAFT',
  seoTitle: '',
  metaDescription: '',
};

const META_PREFIX = '<!--NATBIOS_META:';
const META_SUFFIX = '-->';

export function serializeArticleBody(plainBody: string, meta: ArticleSrsMeta): string {
  const cleaned = plainBody.trim();
  const hasMeta =
    meta.templateType !== 'standard' ||
    Boolean(meta.dek.trim()) ||
    Boolean(meta.subcategory.trim()) ||
    Boolean(meta.species.trim()) ||
    Boolean(meta.topics.trim()) ||
    Boolean(meta.imageCredit.trim()) ||
    Boolean(meta.caption.trim()) ||
    Boolean(meta.videoUrl.trim()) ||
    meta.keyFindings.some((f) => f.trim().length > 0) ||
    Boolean(meta.sources.trim()) ||
    Boolean(meta.methodology.trim()) ||
    meta.workflowStatus !== 'DRAFT' ||
    Boolean(meta.seoTitle.trim()) ||
    Boolean(meta.metaDescription.trim());

  if (!hasMeta) return cleaned;

  const compact: ArticleSrsMeta = {
    ...meta,
    keyFindings: meta.keyFindings.map((k) => k.trim()).filter(Boolean),
  };

  return `${META_PREFIX}${JSON.stringify(compact)}${META_SUFFIX}\n\n${cleaned}`;
}

export function parseArticleBody(rawBody: string | null): {
  cleanBody: string;
  meta: ArticleSrsMeta;
} {
  if (!rawBody) {
    return { cleanBody: '', meta: { ...DEFAULT_SRS_META } };
  }

  const startIdx = rawBody.indexOf(META_PREFIX);
  if (startIdx === -1) {
    return { cleanBody: rawBody, meta: { ...DEFAULT_SRS_META } };
  }

  const endIdx = rawBody.indexOf(META_SUFFIX, startIdx + META_PREFIX.length);
  if (endIdx === -1) {
    return { cleanBody: rawBody, meta: { ...DEFAULT_SRS_META } };
  }

  const jsonStr = rawBody.slice(startIdx + META_PREFIX.length, endIdx);
  const rest = (
    rawBody.slice(0, startIdx) + rawBody.slice(endIdx + META_SUFFIX.length)
  ).trim();

  try {
    const parsed = JSON.parse(jsonStr) as Partial<ArticleSrsMeta>;
    return {
      cleanBody: rest,
      meta: {
        ...DEFAULT_SRS_META,
        ...parsed,
        keyFindings: Array.isArray(parsed.keyFindings) ? parsed.keyFindings : [],
      },
    };
  } catch {
    return { cleanBody: rawBody, meta: { ...DEFAULT_SRS_META } };
  }
}

export function extractYouTubeEmbedUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0` : null;
}
