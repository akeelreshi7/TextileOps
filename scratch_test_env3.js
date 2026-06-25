const fs = require('fs');
const content = fs.readFileSync('.env.local', 'utf8');
for (const line of content.split('\n')) {
  if (line.startsWith('PADDLE_API_KEY=')) {
    console.log('Raw line:', line.trim());
  }
}
