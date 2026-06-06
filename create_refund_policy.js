const fs = require('fs');
const path = require('path');

const markdownContent = `
# TextileOps Refund Policy

**Effective Date:** June 2026

TextileOps is a subscription-based software platform operated by Archenos.

Please read this Refund Policy carefully before purchasing a subscription.

## 1. Free Trial

TextileOps may offer a free trial period for eligible organizations.

We encourage customers to evaluate the platform during the trial period before purchasing a paid subscription.

Once a paid subscription begins, this Refund Policy applies.

## 2. Monthly Subscriptions

Monthly subscription fees are billed in advance and are generally non-refundable.

You may cancel your subscription at any time. Cancellation prevents future renewals but does not result in a refund for the current billing period.

Your subscription will remain active until the end of the paid billing period.

## 3. Annual Subscriptions

Annual subscriptions are billed in advance for the full subscription term.

If you are a first-time customer, you may request a refund within fourteen (14) calendar days of your initial annual subscription purchase.

Refund requests submitted after this period are generally not eligible for a refund unless required by applicable law.

Renewal payments for annual subscriptions are generally non-refundable.

## 4. Duplicate Charges & Billing Errors

If you believe you have been charged incorrectly, charged multiple times, or experienced a billing error, please contact us promptly.

Verified billing errors and duplicate charges will be refunded.

## 5. Cancellation

You may cancel your subscription at any time through the customer billing portal or by contacting support.

Cancellation:

* Stops future subscription renewals.
* Does not automatically generate a refund.
* Does not affect access during the remainder of the current paid period.

## 6. Non-Refundable Situations

Refunds are generally not provided for:

* Failure to cancel before renewal.
* Partial use of a subscription period.
* Unused features or services.
* Change of business requirements.
* User error or misunderstanding of platform functionality.
* Account suspension resulting from violations of our Terms of Service.

## 7. Chargebacks

If you experience a billing issue, please contact us before initiating a chargeback.

We reserve the right to suspend or restrict access to accounts associated with unresolved payment disputes while they are being investigated.

## 8. Consumer Rights

Nothing in this Refund Policy limits any rights that may apply to you under applicable consumer protection laws.

## 9. Contact

For billing questions or refund requests:

Archenos

Support: [textileops@archenos.com](mailto:textileops@archenos.com)

Website: https://www.textileops.com
`;

// I added numbers to the headers manually above to match the logic from the previous script
const lines = markdownContent.trim().split('\n');
let currentSection = null;
const sections = [];

for (const line of lines) {
    const match = line.match(/^##\s+(\d+)\.\s+(.*)$/);
    if (match) {
        if (currentSection) {
            sections.push(currentSection);
        }
        currentSection = {
            num: parseInt(match[1]),
            title: match[2].trim(),
            contentLines: []
        };
    } else if (currentSection && line.trim() !== '') {
        currentSection.contentLines.push(line.trim());
    }
}
if (currentSection) sections.push(currentSection);

function generateId(title) {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

const sectionsCode = sections.map(s => {
    const id = generateId(s.title);
    
    // Build react content
    let jsxContent = `        <div className="space-y-4">\n`;
    let inList = false;
    for (let i = 0; i < s.contentLines.length; i++) {
        let text = s.contentLines[i];
        
        // Handle bolding or lists if needed
        if (text.startsWith('* ')) {
            if (!inList) {
                jsxContent += `          <ul className="list-disc pl-6 space-y-2 text-text-secondary">\n`;
                inList = true;
            }
            jsxContent += `            <li>${text.substring(2)}</li>\n`;
        } else {
            if (inList) {
                jsxContent += `          </ul>\n`;
                inList = false;
            }
            // replace markdown links with actual links
            text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" className="text-brand-teal hover:underline">$1</a>');
            jsxContent += `          <p className="leading-relaxed text-text-secondary">${text}</p>\n`;
        }
    }
    if (inList) {
        jsxContent += `          </ul>\n`;
    }
    jsxContent += `        </div>`;

    const searchContent = s.contentLines.join(' ').replace(/['"]/g, '').replace(/[^a-zA-Z0-9\s]/g, '');

    return `    {
      id: "${id}",
      num: ${s.num},
      title: "${s.title}",
      tldr: "${s.title} terms and conditions.",
      keywords: ["${id.split('-').join('", "')}"],
      searchContent: "${searchContent}",
      content: (
${jsxContent}
      )
    }`;
}).join(',\n');

const arrayCode = `  const SECTIONS: TermSection[] = [\n${sectionsCode}\n  ];`;

// Replace in file
const baseFile = 'c:\\Users\\AKEEL ASHRAF\\OneDrive\\Desktop\\TextileOS\\src\\app\\terms\\page.tsx';
const targetDir = 'c:\\Users\\AKEEL ASHRAF\\OneDrive\\Desktop\\TextileOS\\src\\app\\refund-policy';
const targetFile = path.join(targetDir, 'page.tsx');

let fileContent = fs.readFileSync(baseFile, 'utf8');

const startIdx = fileContent.indexOf('  const SECTIONS: TermSection[] = [');
const endMarker = '  ];\n\n  // Intersection Observer for highlighting table of contents';
const endIdx = fileContent.indexOf(endMarker);

if (startIdx !== -1 && endIdx !== -1) {
    const before = fileContent.substring(0, startIdx);
    const after = fileContent.substring(endIdx + 4);
    
    let newContent = before + arrayCode + after;
    
    // Custom replacements for Refund Policy
    newContent = newContent.replace('export default function TermsPage', 'export default function RefundPolicyPage');
    newContent = newContent.replace('<title>Terms of Service | TextileOps</title>', '<title>Refund Policy | TextileOps</title>');
    newContent = newContent.replace('content="Review the TextileOps Terms of Service, billing agreement, user terms, and legal governance rules for using the platform."', 'content="Review the TextileOps Refund Policy to understand our rules on trial periods, billing, cancellations, and refunds."');
    newContent = newContent.replace('Terms of Service\n          </h1>', 'Refund Policy\n          </h1>');
    
    if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
    }
    fs.writeFileSync(targetFile, newContent);
    console.log("Created Refund Policy successfully!");
} else {
    console.log("Could not find boundaries.");
}
