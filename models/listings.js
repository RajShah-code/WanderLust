const mongoose = require('mongoose');
const schema = mongoose.Schema;
const comment = require('./comment.js');

const listingSchema = new schema({
    title: String,
    description: String, 
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    image: { 
        type: String ,
        default: 'https://images.unsplash.com/photo-1559767949-0faa5c7e9992?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8YWlyYm5ifGVufDB8fDB8fHww'
    },
    price: Number,
    location: String,
    country: String,
    comments: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Comment'
        }
    ]
});

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing;
