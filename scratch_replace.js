const fs = require('fs');
const paths = [
  'src/app/about/page.tsx',
  'src/app/free-trial/page.tsx',
  'src/app/privacy/page.tsx',
  'src/app/refund-policy/page.tsx',
  'src/app/terms/page.tsx'
];

paths.forEach(p => {
  if (fs.existsSync(p)) {
    let c = fs.readFileSync(p, 'utf-8');
    
    // Header link
    c = c.replace(/<Link href="\/#demo" className="hover:text-brand-teal transition-colors">Demo<\/Link>/g, 
                  '<Link href="/trial" className="hover:text-brand-teal transition-colors">Free Trial</Link>');
    
    // Desktop CTA
    c = c.replace(/<Link href="\/#demo" className="bg-gradient-to-r([^>]+)>\s*Book Demo\s*<\/Link>/g, 
                  '<Link href="/trial" className="bg-gradient-to-r$1>\n                Start Free Trial\n              </Link>');
                  
    // Mobile menu link
    c = c.replace(/<Link href="\/#demo" onClick={\(\) => setIsMenuOpen\(false\)} className="hover:text-brand-teal">Demo<\/Link>/g, 
                  '<Link href="/trial" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Free Trial</Link>');
                  
    // Mobile CTA
    c = c.replace(/href="\/#demo"\s*onClick={\(\) => setIsMenuOpen\(false\)}\s*className="block w-full bg-gradient-to-r([^>]+)>\s*Book Demo\s*<\/Link>/g, 
                  'href="/trial"\n              onClick={() => setIsMenuOpen(false)}\n              className="block w-full bg-gradient-to-r$1>\n              Start Free Trial\n            </Link>');
                  
    // Footer link
    c = c.replace(/<li><Link href="\/#demo" className="hover:text-brand-teal">Demo<\/Link><\/li>/g, 
                  '<li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>');

    // About page specific bottom CTA
    c = c.replace(/<Link href="\/#demo" className="bg-gradient-to-r([^>]+)>\s*Book Live Demo\s*<\/Link>/g, 
                  '<Link href="/trial" className="bg-gradient-to-r$1>\n                Start Free Trial\n              </Link>');

    fs.writeFileSync(p, c);
    console.log('Updated ' + p);
  }
});
