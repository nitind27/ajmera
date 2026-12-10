import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { safeCachedQuery } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const rows = await safeCachedQuery(`blog:${slug}`, 'SELECT * FROM blogs WHERE slug = ? LIMIT 1', [slug], 15000, []);
  const blog = rows[0];
  if (!blog) notFound();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/blogs">Blogs</Link>
            <span>/</span>
            <span>{blog.category_label}</span>
          </div>
          <h1>{blog.title}</h1>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: '880px' }}>
          <img
            src={blog.image_url}
            alt={blog.title}
            style={{ width: '100%', borderRadius: '18px', marginBottom: '26px', boxShadow: 'var(--shadow-md)' }}
          />
          <div className="seo-card" style={{ padding: '32px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--crimson)', marginBottom: '12px' }}>
              {blog.category_label} • Ajmera Fashion Limited Editorial
            </div>
            <p style={{ fontSize: '17px', lineHeight: 1.8, color: 'var(--ink)' }}>{blog.content}</p>
            <div style={{ marginTop: '28px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href="/blogs" className="btn btn-outline btn-sm">
                <ArrowLeft size={15} /> Back to Blogs
              </Link>
              <Link href="/category/saree" className="btn btn-primary btn-sm">
                Explore Wholesale Catalog
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
