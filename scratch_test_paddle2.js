const { Environment, Paddle } = require("@paddle/paddle-node-sdk");
const fs = require('fs');
const localEnv = fs.readFileSync('.env.local', 'utf8');

let apiKey = '';
for(const line of localEnv.split('\n')) {
  if (line.startsWith('PADDLE_API_KEY=')) {
    apiKey = line.split('=')[1].trim().replace(/['"]/g, '');
  }
}

const paddleClient = new Paddle(apiKey, {
  environment: Environment.production,
});

async function run() {
  try {
    const transaction = await paddleClient.transactions.create({
      items: [{ priceId: "pri_01kth6nb90z00e4k7w1ygpas6p", quantity: 1 }],
      customData: {
        companyId: "test",
        planId: "ENTERPRISE",
        interval: "annual",
      },
    });
    console.log("Success:", transaction.id);
  } catch (e) {
    console.error("Error creating transaction:", e);
  }
}

run();
