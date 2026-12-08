// Migration: set featured: true on the seed listings (init/sampleData.js) that
// already exist in the database, so they show on the homepage.
//
//   node scripts/feature-seed-listings.js            dry run, prints what would change
//   node scripts/feature-seed-listings.js --confirm  applies the update
//
// A listing counts as a seed listing when its title, location and country all
// match an entry in init/sampleData.js. Safe to run more than once.
// Connects with MONGODB_URI if set, otherwise MONGO_URL from .env.

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Listing = require('../models/listings.js');
const sampleData = require('../init/sampleData.js');

const confirm = process.argv.includes('--confirm');

async function run() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URL;
  if (!uri) throw new Error('Set MONGODB_URI (or MONGO_URL) in the environment or .env');

  await mongoose.connect(uri);
  console.log(`Connected to database "${mongoose.connection.name}" on ${mongoose.connection.host}`);

  const filter = {
    $or: sampleData.map(({ title, location, country }) => ({ title, location, country })),
  };
  const matches = await Listing.find(filter).select('title location country featured');

  const found = new Set(matches.map((l) => `${l.title}|${l.location}|${l.country}`));
  const missing = sampleData.filter((s) => !found.has(`${s.title}|${s.location}|${s.country}`));
  const toUpdate = matches.filter((l) => !l.featured);

  console.log(`\nSeed entries: ${sampleData.length}. Matching listings in the database: ${matches.length}.`);
  console.log(`Already featured: ${matches.length - toUpdate.length}. To mark featured: ${toUpdate.length}.`);
  toUpdate.forEach((l) => console.log(`  ${l._id}  "${l.title}" (${l.location}, ${l.country})`));
  if (missing.length) {
    console.log(`\n${missing.length} seed entr${missing.length === 1 ? 'y was' : 'ies were'} not found in the database:`);
    missing.forEach((s) => console.log(`  "${s.title}" (${s.location}, ${s.country})`));
  }

  if (!confirm) {
    console.log('\nDry run. Nothing was changed. Re-run with --confirm to apply.');
    return;
  }

  const result = await Listing.updateMany(
    { _id: { $in: toUpdate.map((l) => l._id) } },
    { $set: { featured: true } }
  );
  console.log(`\nMarked ${result.modifiedCount} listing(s) as featured.`);
}

run()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
