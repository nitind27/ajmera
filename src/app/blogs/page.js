import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { safeCachedQuery } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function BlogsPage() {
  const blogs = await safeCachedQuery('blogs:all', 'SELECT * FROM blogs ORDER BY published_date DESC', [], 15000, []);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Blogs</span>
          </div>
          <h1>Textile Insights &amp; Wholesale Guides</h1>
          <p>
            Industry perspectives, seasonal ethnic fashion trends, and practical playbooks for saree,
            kurti, and bridal showroom owners.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cards-grid-3">
            {blogs.map((blog) => (
              <article key={blog.id} className="blog-card">
                <Link href={`/blogs/${blog.slug}`} className="blog-thumb">
                  <img src={blog.image_url} alt={blog.title} />
                </Link>
                <div className="blog-body">
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--crimson)', textTransform: 'uppercase' }}>
                    {blog.category_label}
                  </span>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', margin: '8px 0' }}>
                    {blog.title}
                  </h2>
                  <p style={{ fontSize: '14px', color: 'var(--ink-muted)', marginBottom: '16px', flex: 1 }}>
                    {blog.excerpt}
                  </p>
                  <Link href={`/blogs/${blog.slug}`} className="btn btn-outline btn-sm">
                    Read Full Article <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
