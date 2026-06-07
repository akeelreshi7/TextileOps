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
      if (file.endsWith('.tsx') || file.endsWith('.html') || file.endsWith('.ts')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = [...walk('src/app'), ...walk('legacy-v1')];

files.forEach(p => {
  let c = fs.readFileSync(p, 'utf-8');
  let changed = false;

  // Replace href="/trial" or href="/free-trial" to href="/pricing/trial"
  if (c.includes('href="/trial"')) {
    c = c.replace(/href="\/trial"/g, 'href="/pricing/trial"');
    changed = true;
  }
  if (c.includes('href="/free-trial"')) {
    c = c.replace(/href="\/free-trial"/g, 'href="/pricing/trial"');
    changed = true;
  }
  
  // Fix double footer issue (remove the first Free Trial if there are two adjacent or just clean up)
  // Our previous script resulted in:
  // <li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>
  // <li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>
  if (p.endsWith('.tsx') && c.includes('Free Trial')) {
    const doubleLink = `<li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>\n                <li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>`;
    if (c.includes(doubleLink)) {
      c = c.replace(doubleLink, `<li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>`);
      changed = true;
    }
    
    // Also check for:
    // <li><Link href="/free-trial" className="hover:text-brand-teal">Free Trial</Link></li>
    // <li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>
    const oldDoubleLink = `<li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>\n                <li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>`;
    // Wait, since I already replaced /free-trial to /pricing/trial above, they will both be /pricing/trial now!
  }

  // Same for legacy HTML footer double links
  if (p.endsWith('.html') && c.includes('Free Trial')) {
    const doubleHtmlLink = `<li><a href="/pricing/trial">Free Trial</a></li>\n                        <li><a href="/pricing/trial">Free Trial</a></li>`;
    if (c.includes(doubleHtmlLink)) {
      c = c.replace(doubleHtmlLink, `<li><a href="/pricing/trial">Free Trial</a></li>`);
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(p, c);
    console.log('Updated links in ' + p);
  }
});
