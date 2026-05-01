const mongoose = require('mongoose');
const schema = mongoose.Schema;
const data = require('./sampleData.js');
const listing = require('../models/listings');
require('dotenv').config({ path: '../.env' });

main()
  .then(() => {
    console.log('Data added to MongoDB!')
  })
  .catch(err => console.log(err));

async function main() { 
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URL);
    console.log('Connected to MongoDB!');
}

async function addData() {
    try {
        await listing.insertMany(data);
        console.log('Data added successfully!');
    } catch (err) {
        console.error('Error adding data:', err);
    } finally {
        mongoose.connection.close();
    }
}

addData();