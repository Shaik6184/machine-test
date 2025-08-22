const mongoose = require('mongoose');
const Agent = require('./models/Agent');
require('dotenv').config();

const demoAgents = [
  { name: 'Alice Agent', email: 'alice@example.com', mobile: '+1555000001', password: 'password1' },
  { name: 'Bob Broker', email: 'bob@example.com', mobile: '+1555000002', password: 'password2' },
  { name: 'Carol Coordinator', email: 'carol@example.com', mobile: '+1555000003', password: 'password3' },
  { name: 'Dave Dispatcher', email: 'dave@example.com', mobile: '+1555000004', password: 'password4' },
  { name: 'Eve Executive', email: 'eve@example.com', mobile: '+1555000005', password: 'password5' }
];

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/machine_test');

    // Upsert each agent by email to avoid duplicates
    for (const a of demoAgents) {
      const existing = await Agent.findOne({ email: a.email });
      if (!existing) {
        const agent = new Agent(a);
        await agent.save();
        console.log(`Created agent: ${a.name}`);
      } else {
        console.log(`Agent already exists: ${a.email}`);
      }
    }

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding agents:', err);
    process.exit(1);
  }
}

run();


