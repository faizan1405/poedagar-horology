import { useState } from 'react';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';

export interface AdminBlog {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  isPublished: boolean;
  createdAt: string;
}

interface AdminBlogsTabProps {
  blogs: AdminBlog[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function AdminBlogsTab({ blogs, onRefresh, onToast }: AdminBlogsTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          excerpt: excerpt.trim(),
          content: content.trim(),
          seoTitle: seoTitle.trim() || title.trim(),
          seoDescription: seoDescription.trim(),
          seoKeywords: seoKeywords.trim(),
          isPublished: true,
        }),
      });
      if (res.ok) {
        setTitle('');
        setExcerpt('');
        setContent('');
        setSeoTitle('');
        setSeoDescription('');
        setSeoKeywords('');
        setShowForm(false);
        await onRefresh();
        onToast('Blog post published');
      }
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (b: AdminBlog) => {
    await fetch('/api/blogs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: b.id, isPublished: !b.isPublished }),
    });
    await onRefresh();
    onToast(b.isPublished ? 'Moved to draft' : 'Published');
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/blogs?id=${id}`, { method: 'DELETE' });
    await onRefresh();
    onToast('Blog post deleted');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl">Blog &amp; SEO Journal</h2>
          <p className="mt-1 text-xs text-[#5A554C]">
            Publish SEO-friendly articles visible on <code>#/blog</code>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 bg-[#17171A] px-4 py-2 text-xs text-[#F6F2EA] uppercase"
        >
          <Plus className="h-3.5 w-3.5 text-[#C9A96E]" />
          <span>{showForm ? 'Close' : 'New Blog Post'}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="space-y-4 border border-[#17171A]/15 bg-white p-5">
          <div>
            <label className="block text-xs text-[#5A554C] uppercase">Article Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Why 50M Water Resistance Matters for Everyday Watches"
              className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5A554C] uppercase">Short Excerpt</label>
            <input
              type="text"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="1–2 sentence summary..."
              className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5A554C] uppercase">Article Content</label>
            <textarea
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your full article here..."
              className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 border-t border-[#17171A]/10 pt-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs text-[#5A554C] uppercase">SEO Title</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Meta title"
                className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5A554C] uppercase">SEO Keywords</label>
              <input
                type="text"
                value={seoKeywords}
                onChange={(e) => setSeoKeywords(e.target.value)}
                placeholder="poedagar, quartz watch, 50m"
                className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5A554C] uppercase">SEO Description</label>
              <input
                type="text"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Meta description"
                className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-[#17171A] px-6 py-2.5 text-xs text-[#F6F2EA] uppercase hover:bg-[#8B6524]"
          >
            {saving ? 'Publishing...' : 'Publish Blog Post'}
          </button>
        </form>
      )}

      {blogs.length === 0 ? (
        <div className="border border-[#17171A]/12 bg-white p-10 text-center text-sm text-[#5A554C]">
          No blog posts yet. Click "New Blog Post" to publish your first SEO article.
        </div>
      ) : (
        <div className="space-y-3">
          {blogs.map((b) => (
            <div
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-4 border border-[#17171A]/12 bg-white p-4"
            >
              <div>
                <div className="font-display text-lg">{b.title}</div>
                <div className="text-xs text-[#5A554C]">
                  /{b.slug} · {b.isPublished ? 'Published' : 'Draft'}
                  {b.seoKeywords ? ` · Keywords: ${b.seoKeywords}` : ''}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePublish(b)}
                  className="inline-flex items-center gap-1 border border-[#17171A]/20 px-3 py-1.5 text-xs uppercase"
                >
                  {b.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {b.isPublished ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b.id)}
                  className="border border-red-300 p-1.5 text-red-600 hover:bg-red-50"
                  aria-label="Delete blog"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
