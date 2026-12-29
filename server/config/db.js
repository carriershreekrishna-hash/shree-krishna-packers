const mongoose = require('mongoose');

mongoose.set('bufferTimeoutMS', 30000);
mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected — mongoose will retry.'));

const RETRY_DELAY_MS = 5000;
const MAX_ATTEMPTS = 60;

async function tryConnect(uri) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
        retryWrites: true
      });
      console.log('MongoDB connected:', mongoose.connection.name);
      return;
    } catch (err) {
      console.warn(`MongoDB attempt ${attempt}/${MAX_ATTEMPTS} failed: ${err.message}`);
      if (attempt === MAX_ATTEMPTS) throw err;
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

module.exports = async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shree_krishna_packers';
  await tryConnect(uri);
};
