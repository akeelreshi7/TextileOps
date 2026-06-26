const fs = require('fs');
const local = fs.readFileSync('.env.local', 'utf8');
console.log('--- env.local ---');
for(const line of local.split('\n')) {
  if (line.includes('PADDLE')) console.log(line.trim());
}
