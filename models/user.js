const mongoose = require('mongoose');
const schema = mongoose.Schema;

// Add .default to extract the function from the module object
const passportLocalMongoose = require('passport-local-mongoose').default || require('passport-local-mongoose');

const user = new schema({
    email: {
        type: String,
        required: true,
        unique: true
    }
});

user.plugin(passportLocalMongoose);

const User = mongoose.model('User', user);
module.exports = User;