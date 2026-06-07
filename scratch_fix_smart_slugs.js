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

  // Replace links using regex matching the full Link or a tag
  // Pattern to match Link or a tags with href to trial or pricing/trial
  const linkRegex = /<(Link|a)([^>]*?)href="(\/trial|\/pricing\/trial|\/free-trial)"([^>]*?)>([\s\S]*?)<\/(Link|a)>/g;
  
  c = c.replace(linkRegex, (match, tagOpen, attrs1, oldHref, attrs2, innerText, tagClose) => {
    let newHref = oldHref;
    const lowerText = innerText.toLowerCase();
    
    // If it's a "Start" button, point to /trial
    if (lowerText.includes('start')) {
      newHref = '/trial';
    } 
    // If it's just "Free Trial" or "Learn", point to /pricing/trial
    else if (lowerText.includes('free trial') || lowerText.includes('learn')) {
      newHref = '/pricing/trial';
    }

    if (newHref !== oldHref) {
      changed = true;
      return `<${tagOpen}${attrs1}href="${newHref}"${attrs2}>${innerText}</${tagClose}>`;
    }
    
    return match;
  });

  if (changed) {
    fs.writeFileSync(p, c);
    console.log('Fixed buttons in ' + p);
  }
});
