const fs = require('fs');
const paths = [
  'legacy-v1/about/index.html',
  'legacy-v1/contact/index.html',
  'legacy-v1/index.html',
  'legacy-v1/thanks/index.html'
];

paths.forEach(p => {
  if (fs.existsSync(p)) {
    let c = fs.readFileSync(p, 'utf-8');
    
    // Replace Header links
    c = c.replace(/<a href="\.\.\/#demo">Demo<\/a>/g, '<a href="/trial">Free Trial</a>');
    c = c.replace(/<a href="\.\.\/#demo" class="btn btn-primary">Book Demo<\/a>/g, '<a href="/trial" class="btn btn-primary">Start Free Trial</a>');
    
    // Replace Footer links
    c = c.replace(/<a href="\.\.\/#demo">Demo<\/a>/g, '<a href="/pricing/trial">Free Trial</a>');
    c = c.replace(/<li><a href="\.\.\/#demo">Demo<\/a><\/li>/g, '<li><a href="/pricing/trial">Free Trial</a></li>');

    // Replace specific Meta descriptions
    c = c.replace(/Have questions or want a demo\?/g, 'Have questions?');
    
    // Remove entire Demo section from legacy-v1/index.html
    if (p === 'legacy-v1/index.html') {
      const demoSectionRegex = /<!-- Demo Section -->[\s\S]*?<\/section>/;
      c = c.replace(demoSectionRegex, '');
    }

    fs.writeFileSync(p, c);
    console.log('Updated ' + p);
  }
});
