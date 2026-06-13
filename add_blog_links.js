const fs = require('fs');
const path = require('path');

const PAGES = [
  'src/app/page.tsx',
  'src/app/about/page.tsx',
  'src/app/contact/page.tsx',
  'src/app/guide/page.tsx',
  'src/app/pricing/page.tsx',
  'src/app/privacy/page.tsx',
  'src/app/refund-policy/page.tsx',
  'src/app/terms/page.tsx'
];

PAGES.forEach(page => {
  const filePath = path.join(__dirname, page);
  if (!fs.existsSync(filePath)) return;

  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Header Link Desktop
  // Pattern 1: <Link href="/pricing" className="hover:text-brand-teal transition-colors">Pricing</Link>
  // or <Link href="/pricing" className="text-brand-teal transition-colors">Pricing</Link>
  const headerPricingRegex = /(<Link href="\/pricing"[^>]*>Pricing<\/Link>)/;
  if (headerPricingRegex.test(content) && !content.includes('href="/blog" className="hover:text-brand-teal transition-colors"')) {
    content = content.replace(headerPricingRegex, '$1\n            <Link href="/blog" className="hover:text-brand-teal transition-colors">Blog</Link>');
  }

  // Header Link Mobile
  // Pattern: <Link href="/pricing" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Pricing</Link>
  const mobilePricingRegex = /(<Link href="\/pricing" onClick={\(\) => setIsMenuOpen\(false\)}[^>]*>Pricing<\/Link>)/;
  if (mobilePricingRegex.test(content) && !content.includes('href="/blog" onClick={() => setIsMenuOpen(false)}')) {
    content = content.replace(mobilePricingRegex, '$1\n              <Link href="/blog" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Blog</Link>');
  }

  // Footer Link
  // Pattern: <li><Link href="/guide" className="hover:text-brand-teal">Guides</Link></li>
  const footerGuideRegex = /(<li><Link href="\/guide" className="hover:text-brand-teal">Guides<\/Link><\/li>)/;
  if (footerGuideRegex.test(content) && !content.includes('<li><Link href="/blog"')) {
    content = content.replace(footerGuideRegex, '$1\n                <li><Link href="/blog" className="hover:text-brand-teal">Blog</Link></li>');
  }

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${page}`);
  } else {
    console.log(`No changes needed in ${page}`);
  }
});
