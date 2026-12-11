import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen } from 'lucide-react';

interface PublicBlog {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  createdAt: string;
}

export function BlogPage({ onBackHome }: { onBackHome: () => void }) {
  const [blogs, setBlogs] = useState<PublicBlog[]>([]);
  const [selected, setSelected] = useState<PublicBlog | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/blogs')
      .then((r) => (r.ok ? r.json() : { blogs: [] }))
      .then((d: { blogs?: PublicBlog[] }) => setBlogs(d.blogs ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="min-h-screen bg-[#F6F2EA] pt-28 pb-20 text-[#17171A]">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <button
          type="button"
          onClick={() => (selected ? setSelected(null) : onBackHome())}
          className="font-mono-tech inline-flex items-center gap-2 text-xs tracking-[0.16em] text-[#5A554C] uppercase hover:text-[#17171A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {selected ? 'All Articles' : 'Back to Storefront'}
        </button>

        {selected ? (
          <article className="mt-8 border border-[#17171A]/12 bg-white p-6 sm:p-10">
            <div className="font-mono-tech text-xs text-[#8B6524] uppercase">
              {new Date(selected.createdAt).toLocaleDateString('en-IN')}
            </div>
            <h1 className="font-display mt-2 text-3xl sm:text-4xl">{selected.title}</h1>
            {selected.excerpt && (
              <p className="mt-3 text-base text-[#5A554C]">{selected.excerpt}</p>
            )}
            <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-[#17171A]/90">
              {selected.content}
            </div>
          </article>
        ) : (
          <>
            <div className="mt-6 border-b border-[#17171A]/12 pb-6">
              <div className="font-mono-tech flex items-center gap-2 text-xs tracking-[0.2em] text-[#8B6524] uppercase">
                <BookOpen className="h-3.5 w-3.5" />
                Horology Journal
              </div>
              <h1 className="font-display mt-2 text-4xl font-normal sm:text-5xl">
                POEDAGAR Stories &amp; Guides
              </h1>
            </div>

            {loading ? (
              <div className="mt-8 text-sm text-[#5A554C]">Loading articles...</div>
            ) : blogs.length === 0 ? (
              <div className="mt-8 border border-[#17171A]/12 bg-white p-10 text-center text-sm text-[#5A554C]">
                No articles published yet.
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {blogs.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelected(b)}
                    className="border border-[#17171A]/12 bg-white p-6 text-left transition-colors hover:border-[#8B6524]"
                  >
                    <div className="font-mono-tech text-xs text-[#8B6524] uppercase">
                      {new Date(b.createdAt).toLocaleDateString('en-IN')}
                    </div>
                    <h2 className="font-display mt-2 text-2xl">{b.title}</h2>
                    <p className="mt-2 line-clamp-3 text-sm text-[#5A554C]">{b.excerpt}</p>
                    <div className="font-mono-tech mt-4 text-xs text-[#17171A] uppercase underline">
                      Read Article
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
