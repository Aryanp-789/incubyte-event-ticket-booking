const router = require("express").Router();
const mongoose = require("mongoose");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const { protect } = require("../middleware/auth");

router.use(protect);
router.post("/:id/book", async (req, res, next) => {
  const tickets = req.body.tickets;
  if (!Number.isInteger(tickets) || tickets < 1) return res.status(400).json({ message: "Tickets must be a whole number of at least 1." });
  const session = await mongoose.startSession();
  try {
    let booking;
    await session.withTransaction(async () => {
      const event = await Event.findOneAndUpdate(
        { _id: req.params.id, startsAt: { $gt: new Date() }, availableSeats: { $gte: tickets } },
        { $inc: { availableSeats: -tickets } }, { new: true, session }
      );
      if (!event) {
        const exists = await Event.findById(req.params.id).session(session);
        if (!exists) { const e = new Error("Event not found."); e.status = 404; throw e; }
        if (exists.startsAt <= new Date()) { const e = new Error("Past events cannot be booked."); e.status = 400; throw e; }
        const e = new Error("Not enough seats available."); e.status = 409; throw e;
      }
      [booking] = await Booking.create([{ user: req.user.id, event: event.id, tickets, unitPrice: event.ticketPrice, totalPrice: event.ticketPrice * tickets }], { session });
    });
    res.status(201).json(await Booking.findById(booking.id).populate("event"));
  } catch (error) { next(error); }
  finally { await session.endSession(); }
});
router.get("/me", async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user.id }).populate("event").sort({ bookedAt: -1 });
    res.json(bookings);
  } catch (error) { next(error); }
});
router.post("/:id/cancel", async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    let updated;
    await session.withTransaction(async () => {
      const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id, status: "confirmed" }).populate("event").session(session);
      if (!booking) { const e = new Error("Booking not found, already cancelled, or not yours."); e.status = 404; throw e; }
      if (!booking.event || booking.event.startsAt <= new Date()) { const e = new Error("Bookings can only be cancelled before the event starts."); e.status = 400; throw e; }
      const changed = await Booking.updateOne({ _id: booking.id, status: "confirmed", user: req.user.id }, { $set: { status: "cancelled" } }, { session });
      if (changed.modifiedCount !== 1) { const e = new Error("Booking was already cancelled."); e.status = 409; throw e; }
      await Event.updateOne({ _id: booking.event.id }, { $inc: { availableSeats: booking.tickets } }, { session });
      updated = booking.id;
    });
    res.json(await Booking.findById(updated).populate("event"));
  } catch (error) { next(error); }
  finally { await session.endSession(); }
});
module.exports = router;
