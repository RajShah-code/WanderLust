const mongoose = require('mongoose');
const schema = mongoose.Schema;
const comment = require('./comment.js');
const { LIMITS } = require('../utils/listingGuards.js');

const listingSchema = new schema({
    title: { type: String, trim: true, maxlength: LIMITS.title },
    description: { type: String, trim: true, maxlength: LIMITS.description },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    image: { 
        type: String ,
        trim: true,
        maxlength: LIMITS.image,
        default: 'https://images.unsplash.com/photo-1559767949-0faa5c7e9992?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8YWlyYm5ifGVufDB8fDB8fHww'
    },
    price: Number,
    location: { type: String, trim: true, maxlength: LIMITS.location },
    country: { type: String, trim: true, maxlength: LIMITS.country },
    // Only featured listings appear on the homepage. Set by the seed data and
    // scripts/feature-seed-listings.js, never from user input.
    featured: { type: Boolean, default: false },
    comments: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Comment'
        }
    ]
});

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing;
