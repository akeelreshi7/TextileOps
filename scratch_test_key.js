const rawKeyLocal = require('fs').readFileSync('.env.local', 'utf8').split('\n').find(l => l.startsWith('PADDLE_API_KEY'));
const rawKeyEnv = require('fs').readFileSync('.env', 'utf8').split('\n').find(l => l.startsWith('PADDLE_API_KEY'));
console.log('Local:', rawKeyLocal ? rawKeyLocal.substring(0, 30) : 'none');
console.log('Env:', rawKeyEnv ? rawKeyEnv.substring(0, 30) : 'none');
