import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';
import { GalleryFooter } from '../components/gallery/GalleryFooter';
import { GalleryHeader } from '../components/gallery/GalleryHeader';
import { supabase } from '../lib/supabase';
import { useToastStore } from '../stores/useToastStore';
import type { Article } from '../types/database';
import {
  DEFAULT_SRS_META,
  SRS_CATEGORIES,
  WORKFLOW_STATUSES,
  parseArticleBody,
  serializeArticleBody,
  type StoryTemplateType,
  type WorkflowStatus,
} from '../utils/articleMetadata';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

type AdminSectionTab = 'compose' | 'manage' | 'media' | 'seo';
type DestinationKey = 'field-notes' | 'habitats' | 'wildlife';

const STORY_STYLES: Array<{
  id: StoryTemplateType;
  label: string;
  hint: string;
}> = [
  { id: 'field-report', label: 'Field Report', hint: 'Adds a Field Report badge & clean layout' },
  { id: 'investigation', label: 'Investigation', hint: 'Dark serious header for deep reports' },
  { id: 'explainer', label: 'Explainer', hint: '60-second breakdown style' },
  { id: 'photo-essay', label: 'Photo Essay', hint: 'Visual-first photography story' },
  { id: 'standard', label: 'Standard Post', hint: 'Classic clean article' },
];

interface ArticleFormState {
  id: string | null;
  title: string;
  slug: string;
  category: string;
  location: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  author_name: string;
  is_published: boolean;
  templateType: StoryTemplateType;
  dek: string;
  subcategory: string;
  species: string;
  topics: string;
  imageCredit: string;
  caption: string;
  videoUrl: string;
  finding1: string;
  finding2: string;
  finding3: string;
  sources: string;
  methodology: string;
  workflowStatus: WorkflowStatus;
  seoTitle: string;
  metaDescription: string;
}

const INITIAL_FORM: ArticleFormState = {
  id: null,
  title: '',
  slug: '',
  category: 'Field Reports',
  location: '',
  excerpt: '',
  content: '',
  cover_image_url: '',
  author_name: 'NATBIOS Editorial',
  is_published: true,
  templateType: 'field-report',
  dek: '',
  subcategory: '',
  species: '',
  topics: '',
  imageCredit: '',
  caption: '',
  videoUrl: '',
  finding1: '',
  finding2: '',
  finding3: '',
  sources: '',
  methodology: '',
  workflowStatus: 'PUBLISHED',
  seoTitle: '',
  metaDescription: '',
};

const INITIAL_DRAFTS: Record<DestinationKey, ArticleFormState> = {
  'field-notes': { ...INITIAL_FORM, category: 'Field Reports', templateType: 'field-report' },
  habitats: { ...INITIAL_FORM, category: 'Habitats', templateType: 'field-report' },
  wildlife: { ...INITIAL_FORM, category: 'Wildlife', templateType: 'field-report' },
};

function destinationFromCategory(category: string): DestinationKey {
  if (category === 'Habitats') return 'habitats';
  if (category === 'Wildlife') return 'wildlife';
  return 'field-notes';
}

interface OptionalDrawerProps {
  title: string;
  subtitle: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const OptionalDrawer: React.FC<OptionalDrawerProps> = ({
  title,
  subtitle,
  isOpen,
  onToggle,
  children,
}) => (
  <div className="border border-bbc-border bg-white overflow-hidden">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-bbc-lightGray transition-colors"
    >
      <div>
        <span className="block font-serif text-base font-bold text-bbc-black">{title}</span>
        <span className="block text-xs text-bbc-muted mt-0.5">{subtitle}</span>
      </div>
      <span className="text-xs font-bold uppercase tracking-wider text-bbc-black shrink-0 inline-flex items-center gap-1.5">
        {isOpen ? 'Hide' : 'Add'}
        <i
          className={`fa-solid fa-chevron-down text-[10px] transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </span>
    </button>

    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="overflow-hidden border-t border-bbc-border"
        >
          <div className="p-6 bg-bbc-lightGray/60 space-y-4">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

export const NbAdminPage: React.FC = () => {
  const showToast = useToastStore((s) => s.showToast);

  const [activeTab, setActiveTab] = useState<AdminSectionTab>('compose');
  const [activeDestination, setActiveDestination] = useState<DestinationKey>('field-notes');
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [drafts, setDrafts] = useState<Record<DestinationKey, ArticleFormState>>(INITIAL_DRAFTS);

  const form = drafts[activeDestination];
  const setForm = useCallback(
    (updater: ArticleFormState | ((prev: ArticleFormState) => ArticleFormState)) => {
      setDrafts((prevAll) => {
        const current = prevAll[activeDestination];
        const next = typeof updater === 'function' ? updater(current) : updater;
        return { ...prevAll, [activeDestination]: next };
      });
    },
    [activeDestination]
  );

  // Progressive disclosure drawers
  const [openMediaDrawer, setOpenMediaDrawer] = useState(false);
  const [openFindingsDrawer, setOpenFindingsDrawer] = useState(false);
  const [openSeoDrawer, setOpenSeoDrawer] = useState(false);

  // Manage tab filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const loadArticles = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      setArticles((data ?? []) as Article[]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load articles.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadArticles();
  }, [loadArticles]);

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: prev.id ? prev.slug : slugify(title),
    }));
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `article-covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from('thumbnails')
        .upload(path, file, { upsert: true });
      if (uploadErr) throw new Error(uploadErr.message);

      const { data: pub } = supabase.storage.from('thumbnails').getPublicUrl(path);
      setForm((prev) => ({ ...prev, cover_image_url: pub.publicUrl }));
      showToast('Cover photo uploaded!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cover upload failed.', 'error');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Please enter a Headline.', 'error');
      return;
    }
    const finalSlug = slugify(form.slug || form.title);
    if (!finalSlug) {
      showToast('Please enter a valid Headline or URL link.', 'error');
      return;
    }

    setSaving(true);
    try {
      const serializedBody = serializeArticleBody(form.content, {
        ...DEFAULT_SRS_META,
        templateType: form.templateType,
        dek: form.excerpt.trim(),
        subcategory: form.subcategory.trim(),
        species: form.species.trim(),
        topics: form.topics.trim(),
        imageCredit: form.imageCredit.trim(),
        caption: form.caption.trim(),
        videoUrl: form.videoUrl.trim(),
        keyFindings: [form.finding1, form.finding2, form.finding3]
          .map((x) => x.trim())
          .filter(Boolean),
        sources: form.sources.trim(),
        methodology: form.methodology.trim(),
        workflowStatus: form.is_published ? 'PUBLISHED' : form.workflowStatus,
        seoTitle: form.seoTitle.trim(),
        metaDescription: form.metaDescription.trim(),
      });

      const payload = {
        title: form.title.trim(),
        slug: finalSlug,
        category: form.category.trim() || 'Field Notes',
        location: form.location.trim() || null,
        excerpt: form.excerpt.trim() || null,
        body: serializedBody || null,
        cover_image: form.cover_image_url.trim() || null,
        author: form.author_name.trim() || 'NATBIOS Editorial',
        is_published: form.is_published,
      };

      if (form.id) {
        const { error } = await supabase.from('articles').update(payload).eq('id', form.id);
        if (error) throw new Error(error.message);
        showToast('Story updated!', 'success');
      } else {
        const { error } = await supabase.from('articles').insert(payload);
        if (error) throw new Error(error.message);
        showToast(
          form.is_published
            ? 'Story published! Now live on Homepage & /articles.'
            : 'Saved as private draft.',
          'success'
        );
      }

      setForm(INITIAL_DRAFTS[activeDestination]);
      setOpenMediaDrawer(false);
      setOpenFindingsDrawer(false);
      setOpenSeoDrawer(false);
      await loadArticles();
      setActiveTab('manage');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save story.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (article: Article) => {
    const { cleanBody, meta } = parseArticleBody(article.body);
    const dest = destinationFromCategory(article.category || 'Field Notes');
    setActiveDestination(dest);
    setDrafts((prevAll) => ({
      ...prevAll,
      [dest]: {
        id: article.id,
        title: article.title,
        slug: article.slug,
        category: article.category || 'Field Notes',
        location: article.location || '',
        excerpt: article.excerpt || '',
        content: cleanBody,
        cover_image_url: article.cover_image || '',
        author_name: article.author || 'NATBIOS Editorial',
        is_published: Boolean(article.is_published),
        templateType: meta.templateType,
        dek: meta.dek,
        subcategory: meta.subcategory,
        species: meta.species,
        topics: meta.topics,
        imageCredit: meta.imageCredit,
        caption: meta.caption,
        videoUrl: meta.videoUrl,
        finding1: meta.keyFindings[0] || '',
        finding2: meta.keyFindings[1] || '',
        finding3: meta.keyFindings[2] || '',
        sources: meta.sources,
        methodology: meta.methodology,
        workflowStatus: meta.workflowStatus,
        seoTitle: meta.seoTitle,
        metaDescription: meta.metaDescription,
      },
    }));
    setOpenMediaDrawer(Boolean(meta.videoUrl || meta.imageCredit || meta.caption || meta.species || meta.topics));
    setOpenFindingsDrawer(Boolean(meta.keyFindings.length || meta.sources || meta.methodology));
    setOpenSeoDrawer(Boolean(meta.seoTitle || meta.metaDescription));
    setActiveTab('compose');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePublish = async (article: Article) => {
    try {
      const { error } = await supabase
        .from('articles')
        .update({ is_published: !article.is_published })
        .eq('id', article.id);
      if (error) throw new Error(error.message);
      showToast(
        !article.is_published ? 'Story is now live!' : 'Story moved to drafts.',
        'success'
      );
      await loadArticles();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed.', 'error');
    }
  };

  const handleDelete = async (article: Article) => {
    try {
      const { error } = await supabase.from('articles').delete().eq('id', article.id);
      if (error) throw new Error(error.message);
      if (form.id === article.id) setForm(INITIAL_DRAFTS[activeDestination]);
      showToast('Story deleted.', 'success');
      await loadArticles();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const filteredArticles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter === 'published' && !a.is_published) return false;
      if (statusFilter === 'draft' && a.is_published) return false;
      if (categoryFilter !== 'All' && a.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        (a.author || '').toLowerCase().includes(q) ||
        (a.location || '').toLowerCase().includes(q)
      );
    });
  }, [articles, searchTerm, statusFilter, categoryFilter]);

  const publishedCount = articles.filter((a) => a.is_published).length;
  const draftCount = articles.length - publishedCount;
  const activeStyleInfo = STORY_STYLES.find((s) => s.id === form.templateType) ?? STORY_STYLES[0];

  return (
    <div className="min-h-screen flex flex-col bg-bbc-lightGray text-bbc-black">
      <SeoHead
        title="Admin Studio | NATBIOS"
        description="Write, publish, and manage NATBIOS stories and stock media."
        path="/nbadmin"
      />
      <GalleryHeader sectionLabel="Admin Studio" />

      {/* Clean Dark Header + Tabs */}
      <div className="bg-bbc-black text-white border-b border-gray-800">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-8 pb-0">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-bbc-accent mb-1">
                NATBIOS Admin Panel
              </p>
              <h1 className="font-serif text-3xl font-bold">Content &amp; Story Studio</h1>
            </div>
            <div className="flex items-center gap-6 text-xs">
              <div>
                <span className="block text-[10px] uppercase tracking-widest text-gray-400">
                  Live Stories
                </span>
                <span className="font-serif text-xl font-bold text-bbc-accent">
                  {publishedCount}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-widest text-gray-400">
                  Drafts
                </span>
                <span className="font-serif text-xl font-bold text-white">{draftCount}</span>
              </div>
              <Link
                to="/articles"
                className="rounded-[6px] border border-white/30 px-4 py-2 text-[11px] font-bold uppercase tracking-wider hover:bg-bbc-accent hover:text-black hover:border-bbc-accent transition-colors"
              >
                Open Live Stories &rarr;
              </Link>
            </div>
          </div>

          <div className="flex overflow-x-auto gap-1.5 scrollbar-none" role="tablist">
            {(
              [
                { id: 'compose', label: form.id ? 'Edit Story' : 'Write New Story', icon: 'fa-pen-nib' },
                { id: 'manage', label: `All Stories (${articles.length})`, icon: 'fa-layer-group' },
                { id: 'media', label: 'Upload Stock Photos & Videos', icon: 'fa-cloud-arrow-up' },
                { id: 'seo', label: 'Where Things Appear', icon: 'fa-compass' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative shrink-0 px-5 py-3 text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2 transition-colors ${
                    active
                      ? 'text-bbc-black'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="adminActiveTabBg"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-bbc-lightGray"
                    />
                  )}
                  <i className={`relative z-[1] fa-solid ${tab.icon}`} aria-hidden="true" />
                  <span className="relative z-[1]">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-8 py-8">
        <AnimatePresence mode="wait">
          {/* TAB 1: SPACIOUS 2-COLUMN STORY WRITER + LIVE CARD PREVIEW */}
          {activeTab === 'compose' && (
            <motion.form
              key="compose"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.165, 0.84, 0.44, 1] }}
              onSubmit={handleSave}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-8 space-y-6">
                {/* Where does this appear banner + Destination Selector */}
                <div className="bg-white border border-bbc-border p-5 space-y-3 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-bbc-muted">
                      Where Should This Publish on the Website?
                    </span>
                    {form.id && (
                      <button
                        type="button"
                        onClick={() => setForm(INITIAL_DRAFTS[activeDestination])}
                        className="text-xs text-bbc-black font-bold uppercase tracking-wider underline shrink-0"
                      >
                        + Start New Story
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        key: 'field-notes' as const,
                        label: 'Field Notes & Science',
                        desc: 'Homepage Field Notes + /articles',
                      },
                      {
                        key: 'habitats' as const,
                        label: 'Habitats of the East',
                        desc: 'Homepage Habitats section',
                      },
                      {
                        key: 'wildlife' as const,
                        label: 'Wildlife of Eastern India',
                        desc: 'Homepage Wildlife section',
                      },
                    ].map((dest) => {
                      const isActive = activeDestination === dest.key;
                      return (
                        <button
                          key={dest.key}
                          type="button"
                          onClick={() => setActiveDestination(dest.key)}
                          className={`p-3 border text-left transition-colors ${
                            isActive
                              ? 'border-bbc-black bg-bbc-accent text-bbc-black'
                              : 'border-bbc-border bg-bbc-lightGray text-bbc-black hover:border-bbc-black'
                          }`}
                        >
                          <span className="block text-xs font-bold">{dest.label}</span>
                          <span className="block text-[11px] opacity-80 mt-0.5">{dest.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 1: Pick Story Style */}
                <div className="bg-white border border-bbc-border p-6 sm:p-8 space-y-6 shadow-sm">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-bbc-muted mb-3">
                      1. Choose Page Style (Only pick one)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {STORY_STYLES.map((style) => {
                        const selected = form.templateType === style.id;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, templateType: style.id }))}
                            className={`relative p-3 border text-left transition-colors ${
                              selected
                                ? 'border-bbc-black text-white'
                                : 'border-bbc-border bg-white text-bbc-black hover:border-bbc-black hover:bg-bbc-lightGray'
                            }`}
                          >
                            {selected && (
                              <motion.span
                                layoutId="activeStylePill"
                                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                className="absolute inset-0 bg-bbc-black"
                              />
                            )}
                            <span className="relative z-[1] block text-xs font-bold">
                              {style.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs text-bbc-muted mt-2.5">
                      <i
                        className="fa-solid fa-wand-magic-sparkles text-bbc-accentDark mr-1.5"
                        aria-hidden="true"
                      />
                      {activeStyleInfo.hint}
                    </p>
                  </div>

                {/* Step 2: Essential Fields */}
                <div className="space-y-4 pt-2 border-t border-bbc-border">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5">
                      Story Headline *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder="e.g. The Living Ganga: What We Found Along Bihar's River"
                      className="w-full px-4 py-3 bg-white border border-bbc-border text-base font-serif focus:outline-none focus:border-bbc-black"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5">
                      Short Summary (1–2 lines shown on cards)
                    </label>
                    <textarea
                      rows={2}
                      value={form.excerpt}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, excerpt: e.target.value, dek: e.target.value }))
                      }
                      placeholder="A quick summary to hook readers before they click..."
                      className="w-full px-4 py-2.5 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5">
                        Category
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                        className="w-full px-3 py-2.5 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                      >
                        {SRS_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5">
                        Location
                      </label>
                      <input
                        type="text"
                        value={form.location}
                        onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                        placeholder="e.g. Valmiki, Bihar"
                        className="w-full px-3 py-2.5 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5">
                        Author Name
                      </label>
                      <input
                        type="text"
                        value={form.author_name}
                        onChange={(e) => setForm((p) => ({ ...p, author_name: e.target.value }))}
                        className="w-full px-3 py-2.5 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                      />
                    </div>
                  </div>

                  {/* Cover Image Upload + Live Preview */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-2">
                    <div className="sm:col-span-8 space-y-2">
                      <label className="block text-[11px] font-bold uppercase tracking-wider">
                        Cover Photo (Upload or Paste URL)
                      </label>
                      <input
                        type="url"
                        value={form.cover_image_url}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, cover_image_url: e.target.value }))
                        }
                        placeholder="https://... (auto-fills when you upload)"
                        className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                      />
                      <label className="inline-flex items-center gap-2 cursor-pointer border border-bbc-black px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-bbc-black hover:text-white transition-colors">
                        <i className="fa-solid fa-upload" aria-hidden="true" />
                        <span>{uploadingCover ? 'Uploading…' : 'Choose Cover Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCoverUpload}
                          disabled={uploadingCover}
                          className="sr-only"
                        />
                      </label>
                    </div>

                    <div className="sm:col-span-4 aspect-video border border-bbc-border bg-bbc-lightGray flex items-center justify-center overflow-hidden">
                      {form.cover_image_url ? (
                        <img
                          src={form.cover_image_url}
                          alt="Cover preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[11px] uppercase tracking-wider text-bbc-muted">
                          No Cover Yet
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5">
                      Full Story Text
                    </label>
                    <textarea
                      rows={9}
                      value={form.content}
                      onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                      placeholder="Write your full article here. Use blank lines between paragraphs..."
                      className="w-full px-4 py-3 bg-white border border-bbc-border text-sm leading-relaxed focus:outline-none focus:border-bbc-black"
                    />
                  </div>
                </div>
              </div>

              {/* Optional Collapsible Drawers */}
              <div className="space-y-3">
                <OptionalDrawer
                  title="Optional: Video, Photo Credit & Tags"
                  subtitle="Embed a YouTube video, add photographer credit, caption, or species tag"
                  isOpen={openMediaDrawer}
                  onToggle={() => setOpenMediaDrawer((v) => !v)}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                        YouTube Video Link
                      </label>
                      <input
                        type="url"
                        value={form.videoUrl}
                        onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
                        placeholder="https://youtube.com/watch?v=..."
                        className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                        Photo Credit
                      </label>
                      <input
                        type="text"
                        value={form.imageCredit}
                        onChange={(e) => setForm((p) => ({ ...p, imageCredit: e.target.value }))}
                        placeholder="e.g. MJ Wildlife"
                        className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                        Photo Caption
                      </label>
                      <input
                        type="text"
                        value={form.caption}
                        onChange={(e) => setForm((p) => ({ ...p, caption: e.target.value }))}
                        placeholder="Short description under the cover photo"
                        className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                        Species Featured
                      </label>
                      <input
                        type="text"
                        value={form.species}
                        onChange={(e) => setForm((p) => ({ ...p, species: e.target.value }))}
                        placeholder="e.g. Gangetic Dolphin"
                        className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                      Topic Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={form.topics}
                      onChange={(e) => setForm((p) => ({ ...p, topics: e.target.value }))}
                      placeholder="Ganga, Wetlands, Biodiversity"
                      className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                    />
                  </div>
                </OptionalDrawer>

                <OptionalDrawer
                  title="Optional: Key Takeaways & Sources"
                  subtitle="Add 3 quick bullet takeaways (01/02/03) and cite field sources"
                  isOpen={openFindingsDrawer}
                  onToggle={() => setOpenFindingsDrawer((v) => !v)}
                >
                  <div className="space-y-2.5">
                    <label className="block text-[11px] font-bold uppercase tracking-wider">
                      3 Key Takeaways (shown in a highlighted box at the top)
                    </label>
                    <input
                      type="text"
                      value={form.finding1}
                      onChange={(e) => setForm((p) => ({ ...p, finding1: e.target.value }))}
                      placeholder="01 — Main discovery"
                      className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                    />
                    <input
                      type="text"
                      value={form.finding2}
                      onChange={(e) => setForm((p) => ({ ...p, finding2: e.target.value }))}
                      placeholder="02 — Supporting evidence"
                      className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                    />
                    <input
                      type="text"
                      value={form.finding3}
                      onChange={(e) => setForm((p) => ({ ...p, finding3: e.target.value }))}
                      placeholder="03 — Why it matters"
                      className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                        Sources &amp; Interviews
                      </label>
                      <textarea
                        rows={2}
                        value={form.sources}
                        onChange={(e) => setForm((p) => ({ ...p, sources: e.target.value }))}
                        placeholder="ZSI reports, local interviews..."
                        className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                        Field Dates &amp; Method
                      </label>
                      <textarea
                        rows={2}
                        value={form.methodology}
                        onChange={(e) => setForm((p) => ({ ...p, methodology: e.target.value }))}
                        placeholder="10-day survey in Jan 2026..."
                        className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                      />
                    </div>
                  </div>
                </OptionalDrawer>

                <OptionalDrawer
                  title="Optional: Custom Link & Google Search Preview"
                  subtitle="Auto-fills from your Headline if left untouched"
                  isOpen={openSeoDrawer}
                  onToggle={() => setOpenSeoDrawer((v) => !v)}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                        URL Link Name (/articles/...)
                      </label>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                        placeholder="auto-generated-from-title"
                        className="w-full px-3 py-2 bg-white border border-bbc-border text-sm font-mono focus:outline-none focus:border-bbc-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                        Internal Team Stage
                      </label>
                      <select
                        value={form.workflowStatus}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, workflowStatus: e.target.value as WorkflowStatus }))
                        }
                        className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                      >
                        {WORKFLOW_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                      Google Search Title (leave blank to use Headline)
                    </label>
                    <input
                      type="text"
                      value={form.seoTitle}
                      onChange={(e) => setForm((p) => ({ ...p, seoTitle: e.target.value }))}
                      className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                      Google &amp; WhatsApp Preview Text
                    </label>
                    <textarea
                      rows={2}
                      value={form.metaDescription}
                      onChange={(e) => setForm((p) => ({ ...p, metaDescription: e.target.value }))}
                      className="w-full px-3 py-2 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                    />
                  </div>
                </OptionalDrawer>
              </div>

              {/* Sticky-style Bottom Action Bar */}
              <div className="bg-white border border-bbc-border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <label className="flex items-center gap-3 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
                    className="w-4 h-4 accent-black"
                  />
                  <span>
                    Make visible to public immediately{' '}
                    <span className="text-xs font-normal text-bbc-muted">
                      (uncheck to save privately as draft)
                    </span>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-[6px] bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-widest text-xs px-8 py-4 transition-colors shrink-0"
                >
                  {saving
                    ? 'Saving…'
                    : form.id
                      ? 'Save Changes'
                      : form.is_published
                        ? 'Publish Story →'
                        : 'Save Draft'}
                </button>
              </div>
              </div>

              {/* Right Column: Live Story Card Preview */}
              <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
                <div className="bg-white border border-bbc-border p-5 shadow-sm">
                  <div className="flex items-center justify-between border-b border-bbc-border pb-3 mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-bbc-muted">
                      Live Card Preview
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-bbc-accent text-bbc-black px-2 py-0.5">
                      {activeStyleInfo.label}
                    </span>
                  </div>

                  <div className="group border border-bbc-border bg-white overflow-hidden">
                    <div className="aspect-[16/10] bg-bbc-lightGray overflow-hidden relative">
                      {form.cover_image_url ? (
                        <img
                          src={form.cover_image_url}
                          alt="Live preview"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-bbc-muted gap-1.5">
                          <i className="fa-regular fa-image text-2xl opacity-50" aria-hidden="true" />
                          <span className="text-[10px] uppercase tracking-widest">
                            Cover Photo Preview
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-bbc-tag mb-1.5">
                        {form.category}
                        {form.location ? ` / ${form.location}` : ''}
                      </p>
                      <h3 className="font-serif text-lg font-bold text-bbc-black leading-snug mb-2">
                        {form.title.trim() || 'Your Story Headline Appears Here'}
                      </h3>
                      <p className="text-xs text-bbc-muted line-clamp-2 leading-relaxed mb-4">
                        {form.excerpt.trim() ||
                          'Your 1–2 line short summary will appear here on the Homepage and /articles page.'}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-bbc-muted pt-3 border-t border-bbc-border">
                        <span className="font-semibold text-bbc-black">
                          {form.author_name || 'NATBIOS Editorial'}
                        </span>
                        <span className="font-bold uppercase tracking-wider text-bbc-black">
                          Read &rarr;
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </aside>
            </motion.form>
          )}

          {/* TAB 2: MANAGE ALL STORIES */}
          {activeTab === 'manage' && (
            <motion.section
              key="manage"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="bg-white border border-bbc-border p-6 sm:p-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-bbc-border pb-5 mb-6">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search stories by title, author, or location…"
                    className="w-full sm:w-80 px-3.5 py-2.5 border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as 'all' | 'published' | 'draft')
                    }
                    className="px-3 py-2.5 border border-bbc-border text-xs font-bold uppercase bg-white"
                  >
                    <option value="all">All Status</option>
                    <option value="published">Live Only</option>
                    <option value="draft">Drafts Only</option>
                  </select>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-3 py-2.5 border border-bbc-border text-xs font-bold uppercase bg-white"
                  >
                    <option value="All">All Categories</option>
                    {SRS_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setForm(INITIAL_DRAFTS[activeDestination]);
                    setActiveTab('compose');
                  }}
                  className="rounded-[6px] bg-bbc-black text-white hover:bg-bbc-accent hover:text-bbc-black font-bold uppercase tracking-widest text-xs px-5 py-3 transition-colors shrink-0"
                >
                  + Write New Story
                </button>
              </div>

              {loading ? (
                <p className="text-sm text-bbc-muted">Loading stories…</p>
              ) : filteredArticles.length === 0 ? (
                <div className="border border-bbc-border bg-bbc-lightGray p-12 text-center">
                  <p className="font-serif text-xl font-bold mb-2">No stories found</p>
                  <p className="text-sm text-bbc-muted">
                    Try clearing your search or click &ldquo;+ Write New Story&rdquo;.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredArticles.map((article, idx) => {
                    const { meta } = parseArticleBody(article.body);
                    return (
                      <motion.article
                        key={article.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.2) }}
                        className="border border-bbc-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-bbc-black transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 ${
                                article.is_published
                                  ? 'bg-bbc-accent text-bbc-black'
                                  : 'bg-bbc-lightGray text-bbc-muted border border-bbc-border'
                              }`}
                            >
                              {article.is_published ? 'Live' : 'Draft'}
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-bbc-black text-white">
                              {meta.templateType}
                            </span>
                            <span className="text-[11px] uppercase tracking-wider text-bbc-muted">
                              {article.category}
                              {article.location ? ` · ${article.location}` : ''}
                            </span>
                          </div>
                          <h3 className="font-serif text-lg font-bold truncate">{article.title}</h3>
                          <p className="text-xs text-bbc-muted font-mono truncate">
                            /articles/{article.slug} &bull; {article.author || 'NATBIOS Editorial'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs font-bold uppercase tracking-wider">
                          {article.is_published && (
                            <Link
                              to={`/articles/${article.slug}`}
                              className="border border-bbc-border px-3 py-1.5 hover:border-bbc-black transition-colors"
                            >
                              View
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => handleEdit(article)}
                            className="border border-bbc-border px-3 py-1.5 hover:border-bbc-black transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleTogglePublish(article)}
                            className="border border-bbc-border px-3 py-1.5 hover:border-bbc-black transition-colors"
                          >
                            {article.is_published ? 'Hide' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(article)}
                            className="border border-red-200 text-red-700 px-3 py-1.5 hover:bg-red-600 hover:text-white transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </motion.section>
          )}

          {/* TAB 3: STOCK & B2 MEDIA UPLOADS */}
          {activeTab === 'media' && (
            <motion.section
              key="media"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="grid grid-cols-1 md:grid-cols-2 gap-8"
            >
              <div className="border border-bbc-border p-8 bg-white">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-bbc-accentDark mb-2">
                  Backblaze B2 + Supabase
                </p>
                <h2 className="font-serif text-2xl font-bold mb-3">
                  Upload Stock Photos &amp; 4K Videos
                </h2>
                <p className="text-sm text-bbc-muted leading-relaxed mb-6">
                  This is where you upload paid/free stock photography and 4K video clips to sell in
                  your Stock Gallery. Originals stay safe in Backblaze B2 while previews show
                  automatically.
                </p>
                <Link
                  to="/dashboard?tab=upload"
                  className="inline-flex items-center gap-2 rounded-[6px] bg-bbc-black text-white hover:bg-bbc-accent hover:text-bbc-black font-bold uppercase tracking-widest text-xs px-6 py-3.5 transition-colors"
                >
                  Open Stock Uploader &rarr;
                </Link>
              </div>

              <div className="border border-bbc-border p-8 bg-white">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-bbc-muted mb-2">
                  Public Storefront
                </p>
                <h2 className="font-serif text-2xl font-bold mb-3">Check Live Stock Gallery</h2>
                <p className="text-sm text-bbc-muted leading-relaxed mb-6">
                  Preview all active stock photos and videos just like your buyers see them, test
                  category filters, and verify watermarked playback.
                </p>
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-2 rounded-[6px] border border-bbc-black text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-widest text-xs px-6 py-3.5 transition-colors"
                >
                  Open Stock Gallery &rarr;
                </Link>
              </div>
            </motion.section>
          )}

          {/* TAB 4: WHERE THINGS APPEAR MAP */}
          {activeTab === 'seo' && (
            <motion.section
              key="seo"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="border border-bbc-border p-8 bg-white space-y-6"
            >
              <div>
                <h2 className="font-serif text-2xl font-bold mb-2">
                  Where Your Content Appears on the Website
                </h2>
                <p className="text-sm text-bbc-muted">
                  Quick cheat-sheet so you always know where each upload goes.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="border border-bbc-border p-5 bg-bbc-lightGray">
                  <span className="inline-block bg-bbc-accent text-bbc-black text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 mb-2">
                    Stories (/nbadmin)
                  </span>
                  <h3 className="font-serif text-lg font-bold mb-1">Homepage + /articles</h3>
                  <p className="text-xs text-bbc-muted leading-relaxed">
                    Every published story shows up on <strong>/articles</strong> (all stories) and
                    the latest 3 automatically show on the <strong>Homepage</strong> under Field
                    Notes &amp; Science.
                  </p>
                </div>

                <div className="border border-bbc-border p-5 bg-bbc-lightGray">
                  <span className="inline-block bg-bbc-black text-white text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 mb-2">
                    Stock (/dashboard)
                  </span>
                  <h3 className="font-serif text-lg font-bold mb-1">Stock Gallery (/gallery)</h3>
                  <p className="text-xs text-bbc-muted leading-relaxed">
                    Photos and 4K videos uploaded in <strong>/dashboard</strong> go to Backblaze B2
                    and appear in the searchable <strong>/gallery</strong> marketplace.
                  </p>
                </div>

                <div className="border border-bbc-border p-5 bg-bbc-lightGray">
                  <span className="inline-block bg-white border border-bbc-border text-bbc-black text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 mb-2">
                    SEO Ready
                  </span>
                  <h3 className="font-serif text-lg font-bold mb-1">Google &amp; Social</h3>
                  <p className="text-xs text-bbc-muted leading-relaxed">
                    Every story automatically gets canonical URLs, Open Graph / WhatsApp previews,
                    robots.txt protection, and sitemap indexing.
                  </p>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <GalleryFooter />
    </div>
  );
};

export default NbAdminPage;
