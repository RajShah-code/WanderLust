// Server-side checks for creating and editing a listing. The form has its own
// client-side checks, but anything can be POSTed, so these are the real ones.

const { findBlockedWord } = require('./blocklist.js');

const LIMITS = {
  title: 80,
  description: 1000,
  location: 60,
  country: 60,
  image: 500,
  price: 100000,
};

// Fields a user may set. Anything else in the body (owner, featured,
// comments, ...) is dropped so it can't be set from a crafted request.
const text = (v) => (typeof v === 'string' ? v.trim() : '');

// Returns { data, error }. data holds only the allowed, trimmed fields.
function sanitizeListing(body = {}) {
  const data = {
    title: text(body.title),
    description: text(body.description),
    image: text(body.image),
    location: text(body.location),
    country: text(body.country),
    price: Number(text(String(body.price ?? ''))),
  };

  const fail = (error) => ({ data, error });

  if (data.title.length < 3) return fail('Title must be at least 3 characters.');
  if (data.title.length > LIMITS.title) return fail(`Title must be ${LIMITS.title} characters or fewer.`);
  if (findBlockedWord(data.title)) return fail("That title isn't allowed. Please choose a different one.");

  if (data.description.length < 10) return fail('Description must be at least 10 characters.');
  if (data.description.length > LIMITS.description) {
    return fail(`Description must be ${LIMITS.description} characters or fewer.`);
  }

  if (!data.location) return fail('Town or city is required.');
  if (data.location.length > LIMITS.location) return fail(`Town or city must be ${LIMITS.location} characters or fewer.`);
  if (!data.country) return fail('Country is required.');
  if (data.country.length > LIMITS.country) return fail(`Country must be ${LIMITS.country} characters or fewer.`);

  if (!Number.isFinite(data.price) || data.price <= 0 || data.price > LIMITS.price) {
    return fail(`Price must be a number between 1 and ${LIMITS.price.toLocaleString('en-US')}.`);
  }

  if (data.image) {
    if (data.image.length > LIMITS.image) return fail('Photo link is too long.');
    let url;
    try { url = new URL(data.image); } catch (_) { url = null; }
    if (!url || !['http:', 'https:'].includes(url.protocol)) {
      return fail('Photo link must be a web address starting with http:// or https://.');
    }
  }

  return { data, error: null };
}

module.exports = { LIMITS, sanitizeListing };
