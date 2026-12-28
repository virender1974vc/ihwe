const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function run() {
  try {
    const uri = process.env.MONGO_URI_MAIN || process.env.MONGO_URI || (process.env.MONGO_URI || process.env.MONGODB_URI);
    await mongoose.connect(uri);
    
    let user = await User.findOne({ username: 'testadmin' });
    if (!user) {
      user = new User({
        username: 'testadmin',
        role: 'Super Admin',
      });
    }
    const newPassword = process.env.RESET_ADMIN_PASSWORD || process.argv[2];
    if (!newPassword) {
      throw new Error('Provide new password via RESET_ADMIN_PASSWORD env var or CLI arg');
    }
    user.password = newPassword;
    await user.save();
    console.log('Successfully updated password for', user.username);
    
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
}
run();
