const fs = require('fs');

function parseEnv(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const line of content.split('\n')) {
      if (line.startsWith('PADDLE_ENV=')) console.log('PADDLE_ENV:', line.split('=')[1].trim());
      if (line.startsWith('PADDLE_API_KEY=')) {
        const val = line.split('=')[1].trim().replace(/['"]/g, '');
        console.log('PADDLE_API_KEY starts with:', val.substring(0, 5));
      }
    }
  } catch (e) {}
}

parseEnv('.env');
parseEnv('.env.local');
