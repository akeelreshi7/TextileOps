const fs = require('fs');

const termsMarkdown = `
# TextileOps Terms of Service

**Effective Date:** June 2026

These Terms of Service ("Terms") govern your access to and use of TextileOps, a cloud-based manufacturing workflow, sample approval, vendor collaboration, and production management platform operated by Archenos ("Archenos", "we", "our", or "us").

By accessing or using TextileOps, you agree to these Terms. If you do not agree, you may not access or use the platform.

## 1. About TextileOps

TextileOps is a software-as-a-service platform designed to help textile manufacturers, sourcing companies, buying houses, mills, and production teams manage:

* Samples and specifications
* Buyer approvals
* Revisions and version control
* Production orders
* Vendor collaboration
* Documents and technical files
* Tasks and workflow management
* Reporting and analytics
* Audit logs and operational records

TextileOps is operated by Archenos.

## 2. Account Registration

To use TextileOps, you must create an account or be invited by an authorized organization.

You agree to:

* Provide accurate information
* Keep credentials secure
* Maintain updated contact information
* Accept responsibility for activities performed under your account

You are responsible for all actions performed through your account.

## 3. Organization Accounts

Organizations may invite:

* Team members
* Clients
* Buyers
* Vendors
* External collaborators

Organizations are responsible for managing permissions and access rights for users invited under their workspace.

## 4. Subscription Plans

Certain features require an active subscription.

Plans may include limitations relating to:

* User seats
* Storage capacity
* Active projects
* Sample volume
* Approval volume
* Vendor access
* Reporting capabilities
* API access
* Integrations

Feature availability varies by subscription tier.

## 5. Free Trial

TextileOps may offer a limited free trial.

Trial eligibility, duration, and feature availability may be modified or withdrawn at any time.

Organizations are limited to a single free trial unless otherwise approved by Archenos.

We reserve the right to suspend or terminate accounts created to abuse trial programs.

## 6. Payments

Payments are processed through Paddle and its authorized payment partners.

By subscribing, you authorize recurring charges for:

* Subscription fees
* Add-ons
* Usage-based charges
* Applicable taxes

Failure to maintain valid payment information may result in suspension or termination of access.

## 7. Data Ownership

You retain ownership of data uploaded to TextileOps.

This includes:

* Samples
* Specifications
* Documents
* Production records
* Vendor records
* Client records
* Approval records

You grant Archenos a limited license to process, store, transmit, back up, and display such data solely to operate and improve the Services.

## 8. Client & Vendor Portals

Organizations may invite clients and vendors to dedicated TextileOps portals.

Organizations are solely responsible for:

* Selecting invitees
* Managing permissions
* Determining which information is shared

Archenos is not responsible for information intentionally shared with third parties through portal access.

## 9. Acceptable Use

You may not:

* Access systems without authorization
* Upload malicious code
* Interfere with platform operation
* Reverse engineer the platform
* Attempt unauthorized data access
* Abuse APIs or integrations
* Circumvent subscription limits
* Use TextileOps for unlawful activities

We may suspend accounts that violate these Terms.

## 10. Audit Logs & Operational Records

TextileOps may generate immutable records including:

* Approval histories
* Revision histories
* Production events
* User actions
* Login records
* Audit logs

These records may be retained to maintain compliance, operational integrity, security, and reporting functionality.

## 11. Availability

We strive to provide reliable service but do not guarantee uninterrupted availability.

Scheduled maintenance, infrastructure upgrades, third-party outages, or unforeseen circumstances may temporarily affect access.

## 12. Intellectual Property

TextileOps, including its software, workflows, designs, interfaces, trademarks, branding, and documentation, is owned by Archenos and protected by applicable intellectual property laws.

No rights are granted except those expressly provided in these Terms.

## 13. Termination

Organizations may cancel subscriptions at any time.

Archenos may suspend or terminate accounts for:

* Violations of these Terms
* Fraudulent activity
* Security threats
* Abuse of platform resources
* Non-payment

Following termination, access to the Services may be removed and data may be deleted after applicable retention periods.

## 14. Disclaimer of Warranties

TextileOps is provided on an "as is" and "as available" basis.

To the maximum extent permitted by law, Archenos disclaims all warranties, including warranties of merchantability, fitness for a particular purpose, and non-infringement.

We do not guarantee specific business, manufacturing, or operational outcomes.

## 15. Limitation of Liability

To the maximum extent permitted by law, Archenos shall not be liable for:

* Indirect damages
* Consequential damages
* Loss of profits
* Business interruption
* Loss of production
* Data loss
* Vendor delays
* Manufacturing errors

Archenos' total liability shall not exceed the amount paid by the organization during the twelve months preceding the event giving rise to liability.

## 16. Changes

We may modify these Terms periodically.

Material updates may be communicated through:

* Email
* Platform notifications
* Website notices

Continued use of TextileOps after updates become effective constitutes acceptance of the revised Terms.

## 17. Contact

Archenos

Website: https://www.archenos.com

Platform: https://www.textileops.com

Legal: [legal@archenos.com](mailto:legal@archenos.com)

Support: [textileops@archenos.com](mailto:textileops@archenos.com)
`;

const lines = termsMarkdown.trim().split('\n');
let currentSection = null;
const sections = [];

// Very simple markdown parser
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
const targetFile = 'c:\\Users\\AKEEL ASHRAF\\OneDrive\\Desktop\\TextileOS\\src\\app\\terms\\page.tsx';
let fileContent = fs.readFileSync(targetFile, 'utf8');

const startIdx = fileContent.indexOf('  const SECTIONS: TermSection[] = [');
const endMarker = '  ];\n\n  // Intersection Observer for highlighting table of contents';
const endIdx = fileContent.indexOf(endMarker);

if (startIdx !== -1 && endIdx !== -1) {
    const before = fileContent.substring(0, startIdx);
    const after = fileContent.substring(endIdx + 4);
    
    // Also update the Date string in the header
    let newContent = before + arrayCode + after;
    newContent = newContent.replace('May 2026', 'June 2026').replace('May 2026', 'June 2026');
    
    fs.writeFileSync(targetFile, newContent);
    console.log("Replaced successfully!");
} else {
    console.log("Could not find boundaries.");
}
