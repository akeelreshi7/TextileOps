const fs = require('fs');

function parseEnv(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const line of content.split('\n')) {
      if (line.includes('PRICE_ID')) {
        console.log(filePath, line.trim());
      }
    }
  } catch (e) {}
}

parseEnv('.env');
parseEnv('.env.local');
