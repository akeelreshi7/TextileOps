import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { BlogHeader } from './BlogHeader';

export const metadata: Metadata = {
  title: 'TextileOps Blog - Textile Management Insights & Guides',
  description: 'Discover industry insights, best practices, and step-by-step guides for optimizing your textile sampling, approvals, and production workflows.',
};

const BLOG_POSTS = [
  {
    slug: 'textile-sample-management-guide',
    title: 'The Complete Textile Sample Management Guide: Workflow, Best Practices, Common Mistakes & Checklist',
    description: 'Learn how to manage textile samples efficiently with a proven workflow, best practices, common mistakes to avoid, and a practical checklist for manufacturers, buying houses, and apparel brands.',
    image: '/textile-sample-management-guide.png',
    date: 'Jun 13, 2026',
    category: 'Guides',
  }
];

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-navy-900 text-white selection:bg-brand-teal selection:text-navy-900 font-sans">
      <BlogHeader />

  {/* Hero Section */ }
  <section className="relative pt-32 pb-16 overflow-hidden border-b border-navy-600 bg-navy-800/30">
    <div className="absolute top-0 right-0 w-1/3 h-full bg-brand-teal/5 blur-[100px] pointer-events-none" />
    <div className="max-w-7xl mx-auto px-8 md:px-12 relative z-10 text-center">
      <h1 className="text-[38px] md:text-[54px] font-black leading-[1.1] tracking-[-1px] mb-6">
        TextileOps <span className="text-brand-teal">Blog</span>
      </h1>
      <p className="text-[18px] text-text-secondary max-w-2xl mx-auto leading-relaxed">
        Insights, best practices, and guides on textile sample management and workflow optimization.
      </p>
    </div>
  </section>

  {/* Main Content Layout */ }
  <main className="max-w-7xl mx-auto px-8 md:px-12 py-20">
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
      {BLOG_POSTS.map((post) => (
        <Link href={`/blog/${post.slug}`} key={post.slug} className="group flex flex-col bg-navy-800 rounded-2xl border border-navy-600 overflow-hidden hover:border-brand-teal/50 transition-all hover:-translate-y-1">
          <div className="relative w-full aspect-[16/9] overflow-hidden bg-navy-900">
            <Image
              src={post.image}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="p-8 flex flex-col flex-1">
            <div className="flex items-center gap-4 mb-4">
              <span className="text-[12px] font-bold tracking-widest uppercase text-brand-teal bg-brand-teal/10 px-3 py-1 rounded-full">
                {post.category}
              </span>
              <span className="text-[13px] text-text-muted">{post.date}</span>
            </div>
            <h3 className="text-xl font-bold mb-3 leading-snug group-hover:text-brand-teal transition-colors">
              {post.title}
            </h3>
            <p className="text-text-secondary text-[15px] leading-relaxed mb-6 line-clamp-3">
              {post.description}
            </p>
            <div className="mt-auto flex items-center gap-2 text-brand-teal font-semibold text-[15px]">
              Read Article <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  </main>

  {/* Footer */ }
  <footer className="py-20 border-t border-white/10 bg-navy-900 mt-auto">
    <div className="max-w-7xl mx-auto px-8 md:px-12">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-20">
        <div className="col-span-2">
          <Link href="/" className="flex items-center gap-2.5 text-[24px] font-bold tracking-tight mb-8 shrink-0">
            <div className="relative w-8 h-8 shrink-0">
              <Image src="/logo.svg" alt="TextileOps Logo" fill className="object-contain" />
            </div>
            <div className="whitespace-nowrap">Textile<span className="text-brand-teal">Ops</span></div>
          </Link>
          <p className="text-text-muted text-base max-w-sm leading-relaxed">
            The world's leading fabric sampling management system for professional textile teams.
          </p>
        </div>
        <div>
          <h4 className="font-bold text-base mb-8">Product</h4>
          <ul className="space-y-4 text-text-muted text-sm">
            <li><Link href="/#product" className="hover:text-brand-teal">Overview</Link></li>
            <li><Link href="/#features" className="hover:text-brand-teal">Features</Link></li>
            <li><Link href="/pricing" className="hover:text-brand-teal">Pricing</Link></li>
            <li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-base mb-8">Company</h4>
          <ul className="space-y-4 text-text-muted text-sm">
            <li><Link href="/about" className="hover:text-brand-teal">About</Link></li>
            <li><Link href="/contact" className="hover:text-brand-teal">Contact</Link></li>
            <li><Link href="/guide" className="hover:text-brand-teal">Guides</Link></li>
            <li><Link href="/blog" className="hover:text-brand-teal">Blog</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-base mb-8">Legal</h4>
          <ul className="space-y-4 text-text-muted text-sm">
            <li><Link href="/privacy" className="hover:text-brand-teal">Privacy</Link></li>
            <li><Link href="/terms" className="hover:text-brand-teal">Terms</Link></li>
            <li><Link href="/refund-policy" className="hover:text-brand-teal">Refund Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="pt-12 border-t border-white/5 text-center text-text-muted text-sm">
        <p>&copy; {new Date().getFullYear()} TextileOps. All rights reserved.</p>
      </div>
    </div>
  </footer>
    </div >
  );
}
