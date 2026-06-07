const fs = require('fs');

const files = [
  'src/app/(client)/client/(portal)/approvals/page.tsx',
  'src/app/(client)/client/(portal)/samples/page.tsx',
  'src/app/(client)/client/invite/[token]/page.tsx',
  'src/app/(client)/client/onboarding/page.tsx',
  'src/app/(vendor)/vendor/(portal)/page.tsx',
  'src/app/(vendor)/vendor/invite/[token]/page.tsx',
  'src/app/(vendor)/vendor/onboarding/page.tsx'
];

files.forEach(f => {
  let c = fs.readFileSync(f, 'utf-8');
  
  const metaRegex = /\nimport \{ Metadata \} from 'next';\n\nexport const metadata: Metadata = \{[\s\S]*?\};\n/;
  const match = c.match(metaRegex);
  
  if (match) {
    const metaBlock = match[0];
    
    // Remove the block
    c = c.replace(metaBlock, '');
    
    // Clean up any weird double newlines that might break an import
    // Wait! If the import was:
    // import {
    //
    // <META BLOCK>
    //   ListTodo,
    //
    // The replace just leaves `import {\n  ListTodo,` which is perfectly valid syntax!
    // No need to stitch it further if it just removed the exact block.
    
    // Now prepend the meta block to the top
    c = metaBlock.trim() + '\n\n' + c;
    
    fs.writeFileSync(f, c);
    console.log('Fixed ' + f);
  } else {
    console.log('No metadata block found in ' + f);
  }
});
