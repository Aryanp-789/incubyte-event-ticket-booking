const mongoose = require("mongoose");
const eventSchema = new mongoose.Schema({
  eventCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  venue: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ["concert", "conference", "sports", "theatre", "other"] },
  startsAt: { type: Date, required: true },
  ticketPrice: { type: Number, required: true, min: 0 },
  availableSeats: { type: Number, required: true, min: 0 }
}, { timestamps: true });
eventSchema.index({ startsAt: 1 });
eventSchema.index({ name: "text", venue: "text", category: "text" });
module.exports = mongoose.model("Event", eventSchema);
