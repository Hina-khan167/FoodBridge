const mongoose = require("mongoose");

const DonationSchema = new mongoose.Schema({
  food: String,
  quantity: String,
  location: String,
  image: String,
  status: String
});

module.exports = mongoose.model("Donation", DonationSchema);