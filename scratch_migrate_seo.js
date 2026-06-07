const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = dir + '/' + file;
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.tsx')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('src/app');

files.forEach(p => {
  if (!p.endsWith('page.tsx')) return;
  
  let c = fs.readFileSync(p, 'utf-8');
  let titleMatch = c.match(/<title>([\s\S]*?)<\/title>/);
  let descMatch = c.match(/<meta\s+name="description"\s+content="([^"]*?)"\s*\/>/);

  if (titleMatch || descMatch) {
    let title = titleMatch ? titleMatch[1].trim() : '';
    let desc = descMatch ? descMatch[1].trim() : '';

    // Remove the inline tags
    if (titleMatch) c = c.replace(titleMatch[0], '');
    if (descMatch) c = c.replace(descMatch[0], '');
    
    // Clean up empty lines
    c = c.replace(/^\s*[\r\n]/gm, '\n');
    fs.writeFileSync(p, c);

    console.log(`Removed inline SEO from ${p}`);

    // If it's the root page, just log it, we manually update layout.tsx
    if (p === 'src/app/page.tsx') {
      console.log(`ROOT PAGE: Please update src/app/layout.tsx with Title: "${title}" | Desc: "${desc}"`);
      return;
    }

    const hasUseClient = c.includes('"use client"') || c.includes("'use client'");

    if (hasUseClient) {
      // Create a layout.tsx for the client component
      const layoutPath = path.join(path.dirname(p), 'layout.tsx');
      if (fs.existsSync(layoutPath)) {
        console.log(`WARNING: layout.tsx already exists at ${layoutPath}. Please manually add Metadata.`);
      } else {
        const layoutContent = `import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "${title}",
  description: "${desc}",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
`;
        fs.writeFileSync(layoutPath, layoutContent);
        console.log(`Created ${layoutPath} with Metadata.`);
      }
    } else {
      // It's a server component, inject metadata directly
      // But wait, if it already has export const metadata, don't duplicate.
      if (!c.includes('export const metadata')) {
        const metaStr = `\nimport { Metadata } from 'next';\n\nexport const metadata: Metadata = {\n  title: "${title}",\n  description: "${desc}",\n};\n`;
        // Inject after imports
        const lastImportIndex = c.lastIndexOf('import ');
        if (lastImportIndex !== -1) {
          const endOfImport = c.indexOf('\n', lastImportIndex);
          c = c.slice(0, endOfImport + 1) + metaStr + c.slice(endOfImport + 1);
        } else {
          c = metaStr + c;
        }
        fs.writeFileSync(p, c);
        console.log(`Injected metadata into ${p}`);
      }
    }
  }
});
