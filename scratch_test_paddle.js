const { Environment, Paddle } = require("@paddle/paddle-node-sdk");

const paddleApiKey = "pdl_sdbx_apikey_01ktbqwfzxdbtq0jmhq87kag18_RX5GcZ8dG3js98f3Mdggck_AeM";

const paddleClient = new Paddle(paddleApiKey, {
  environment: Environment.sandbox,
});

async function run() {
  try {
    const transaction = await paddleClient.transactions.create({
      items: [{ priceId: "pri_01ktbq10842p676ckejbagzd89", quantity: 1 }],
      customData: {
        companyId: "test",
        planId: "STARTER",
        interval: "monthly",
      },
    });
    console.log("Success:", transaction.id);
  } catch (e) {
    console.error("Error creating transaction:", e);
  }
}

run();
