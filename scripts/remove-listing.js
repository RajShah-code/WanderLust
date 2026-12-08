// One-off cleanup: find listings whose title matches a pattern, print them,
// and delete them (plus their comments) only when run with --confirm.
//
//   node scripts/remove-listing.js            dry run, prints matches only
//   node scripts/remove-listing.js --confirm  deletes the matches
//
// Connects with MONGODB_URI if set, otherwise MONGO_URL from .env.

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Listing = require('../models/listings.js');
const Comment = require('../models/comment.js');
require('../models/user.js'); // registers the User model so owner can be populated

const TITLE_PATTERN = /epstein/i;
const confirm = process.argv.includes('--confirm');

async function run() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URL;
  if (!uri) throw new Error('Set MONGODB_URI (or MONGO_URL) in the environment or .env');

  await mongoose.connect(uri);
  console.log(`Connected to database "${mongoose.connection.name}" on ${mongoose.connection.host}`);

  const matches = await Listing.find({ title: TITLE_PATTERN }).populate('owner', 'username email');
  if (matches.length === 0) {
    console.log(`No listings match ${TITLE_PATTERN}. Nothing to do.`);
    return;
  }

  console.log(`\n${matches.length} listing(s) match ${TITLE_PATTERN}:\n`);
  for (const l of matches) {
    console.log(`  ${l._id}  "${l.title}"`);
    console.log(`      ${l.location || '?'}, ${l.country || '?'} | $${l.price ?? '?'} | ${l.comments.length} comment(s)`);
    console.log(`      owner: ${l.owner ? `${l.owner.username} <${l.owner.email}> (${l.owner._id})` : 'none'}`);
  }

  if (!confirm) {
    console.log('\nDry run. Nothing was deleted. Re-run with --confirm to delete these listings and their comments.');
    return;
  }

  const listingIds = matches.map((l) => l._id);
  const commentIds = matches.flatMap((l) => l.comments);
  const commentResult = await Comment.deleteMany({ _id: { $in: commentIds } });
  const listingResult = await Listing.deleteMany({ _id: { $in: listingIds } });
  console.log(`\nDeleted ${listingResult.deletedCount} listing(s) and ${commentResult.deletedCount} comment(s).`);
}

run()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
