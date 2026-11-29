import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';
import { GalleryFooter } from '../components/gallery/GalleryFooter';
import { GalleryHeader } from '../components/gallery/GalleryHeader';
import { supabase } from '../lib/supabase';
import { useToastStore } from '../stores/useToastStore';
import type { Article } from '../types/database';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

interface ArticleFormState {
  id: string | null;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  author_name: string;
  is_published: boolean;
}

const INITIAL_FORM: ArticleFormState = {
  id: null,
  title: '',
  slug: '',
  category: 'Field Notes',
  excerpt: '',
  content: '',
  cover_image_url: '',
  author_name: 'NATBIOS Editorial',
  is_published: false,
};

export const NbAdminPage: React.FC = () => {
  const showToast = useToastStore((s) => s.showToast);

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [form, setForm] = useState<ArticleFormState>(INITIAL_FORM);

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
      showToast('Cover image uploaded to Supabase Storage.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cover upload failed.', 'error');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.slug.trim()) {
      showToast('Title and slug are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: slugify(form.slug),
        category: form.category.trim() || 'Field Notes',
        excerpt: form.excerpt.trim() || null,
        body: form.content.trim() || null,
        cover_image: form.cover_image_url.trim() || null,
        author: form.author_name.trim() || 'NATBIOS Editorial',
        is_published: form.is_published,
      };

      if (form.id) {
        const { error } = await supabase.from('articles').update(payload).eq('id', form.id);
        if (error) throw new Error(error.message);
        showToast('Article updated.', 'success');
      } else {
        const { error } = await supabase.from('articles').insert(payload);
        if (error) throw new Error(error.message);
        showToast('Article created.', 'success');
      }

      setForm(INITIAL_FORM);
      await loadArticles();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save article.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (article: Article) => {
    setForm({
      id: article.id,
      title: article.title,
      slug: article.slug,
      category: article.category || 'Field Notes',
      excerpt: article.excerpt || '',
      content: article.body || '',
      cover_image_url: article.cover_image || '',
      author_name: article.author || 'NATBIOS Editorial',
      is_published: Boolean(article.is_published),
    });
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
        !article.is_published ? 'Article published.' : 'Article moved to drafts.',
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
      if (form.id === article.id) setForm(INITIAL_FORM);
      showToast('Article deleted.', 'success');
      await loadArticles();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-bbc-black">
      <SeoHead
        title="Editorial Admin | NATBIOS Field Notes"
        description="Manage NATBIOS Field Notes & Science articles."
        path="/nbadmin"
      />
      <GalleryHeader sectionLabel="Editorial Admin" />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <section className="lg:col-span-5 border border-bbc-border p-6 bg-bbc-lightGray">
          <div className="flex items-center justify-between mb-6">
            <h1 className="font-serif text-2xl font-bold">
              {form.id ? 'Edit Article' : 'New Field Note'}
            </h1>
            {form.id && (
              <button
                type="button"
                onClick={() => setForm(INITIAL_FORM)}
                className="text-xs font-bold uppercase tracking-wider underline"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                  Slug *
                </label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-white border border-bbc-border text-sm font-mono focus:outline-none focus:border-bbc-black"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Author
              </label>
              <input
                type="text"
                value={form.author_name}
                onChange={(e) => setForm((p) => ({ ...p, author_name: e.target.value }))}
                className="w-full px-3 py-2.5 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Cover Image URL or Upload
              </label>
              <input
                type="url"
                value={form.cover_image_url}
                onChange={(e) => setForm((p) => ({ ...p, cover_image_url: e.target.value }))}
                placeholder="https://..."
                className="w-full px-3 py-2.5 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black mb-2"
              />
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverUpload}
                disabled={uploadingCover}
                className="text-xs text-bbc-muted"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Excerpt
              </label>
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                className="w-full px-3 py-2.5 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Body Content
              </label>
              <textarea
                rows={6}
                value={form.content}
                onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                className="w-full px-3 py-2.5 bg-white border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
              />
              Publish immediately
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-bbc-black text-white hover:bg-bbc-accent hover:text-bbc-black font-bold uppercase tracking-widest text-xs py-3.5 transition-colors"
            >
              {saving ? 'Saving...' : form.id ? 'Update Article' : 'Create Article'}
            </button>
          </form>
        </section>

        <section className="lg:col-span-7">
          <div className="flex items-center justify-between border-b border-bbc-border pb-4 mb-6">
            <h2 className="font-serif text-2xl font-bold">Published &amp; Draft Articles</h2>
            <Link
              to="/articles"
              className="text-xs font-bold uppercase tracking-wider text-bbc-muted hover:text-bbc-black"
            >
              View Public Archive &rarr;
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-bbc-muted">Loading articles…</p>
          ) : articles.length === 0 ? (
            <p className="text-sm text-bbc-muted">No articles found.</p>
          ) : (
            <div className="space-y-3">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="border border-bbc-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-bbc-black transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 ${
                          article.is_published
                            ? 'bg-bbc-accent text-bbc-black'
                            : 'bg-bbc-lightGray text-bbc-muted border border-bbc-border'
                        }`}
                      >
                        {article.is_published ? 'Published' : 'Draft'}
                      </span>
                      <span className="text-[11px] uppercase tracking-wider text-bbc-muted">
                        {article.category || 'Field Notes'}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold truncate">{article.title}</h3>
                    <p className="text-xs text-bbc-muted font-mono truncate">/{article.slug}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-xs font-bold uppercase tracking-wider">
                    <button
                      type="button"
                      onClick={() => handleEdit(article)}
                      className="border border-bbc-border px-3 py-1.5 hover:border-bbc-black"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleTogglePublish(article)}
                      className="border border-bbc-border px-3 py-1.5 hover:border-bbc-black"
                    >
                      {article.is_published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(article)}
                      className="border border-red-200 text-red-700 px-3 py-1.5 hover:bg-red-600 hover:text-white"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <GalleryFooter />
    </div>
  );
};

export default NbAdminPage;
