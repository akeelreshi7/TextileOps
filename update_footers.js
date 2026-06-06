const fs = require('fs');
const path = require('path');

const filesToUpdate = [
    'src/app/terms/page.tsx',
    'src/app/refund-policy/page.tsx',
    'src/app/privacy/page.tsx',
    'src/app/page.tsx',
    'src/app/pricing/page.tsx',
    'src/app/contact/page.tsx',
    'src/app/about/page.tsx'
];

for (const relPath of filesToUpdate) {
    const fullPath = path.join('c:\\Users\\AKEEL ASHRAF\\OneDrive\\Desktop\\TextileOS', relPath);
    if (fs.existsSync(fullPath)) {
        let content = fs.readFileSync(fullPath, 'utf8');
        
        // Don't add if already added
        if (content.includes('href="/refund-policy"')) {
            // Except refund-policy page itself might have it in the nav, check if it's in the footer
            // But wait, the refund policy page we generated was from terms page, so its footer has terms but not refund-policy
        }
        
        // Find the Terms link in the footer
        const termsRegex = /(<li><Link href="\/terms"[^>]*>Terms<\/Link><\/li>)/;
        
        if (termsRegex.test(content)) {
            // For the refund-policy page, we should make its link active and terms link inactive
            let isRefundPage = relPath.includes('refund-policy');
            
            let linkToAdd = `\n                <li><Link href="/refund-policy" className="${isRefundPage ? 'text-brand-teal' : 'hover:text-brand-teal'}">Refund Policy</Link></li>`;
            
            content = content.replace(termsRegex, `$1${linkToAdd}`);
            
            // If this is the refund page, we also need to ensure Terms link is NOT active in the footer
            if (isRefundPage) {
                content = content.replace(
                    '<li><Link href="/terms" className="text-brand-teal">Terms</Link></li>',
                    '<li><Link href="/terms" className="hover:text-brand-teal">Terms</Link></li>'
                );
            }
            
            fs.writeFileSync(fullPath, content);
            console.log(`Updated ${relPath}`);
        } else {
            console.log(`Could not find terms link in ${relPath}`);
        }
    } else {
        console.log(`File not found: ${fullPath}`);
    }
}
