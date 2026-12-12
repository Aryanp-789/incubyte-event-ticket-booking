const router = require("express").Router();
const Event = require("../models/Event");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/search", async (req, res, next) => {
  try {
    const { name, venue, category, from, to, minPrice, maxPrice } = req.query;
    const filter = { startsAt: { $gt: new Date() } };
    if (name) filter.name = { $regex: String(name), $options: "i" };
    if (venue) filter.venue = { $regex: String(venue), $options: "i" };
    if (category) filter.category = category;
    if (from || to) {
      if (from && Number.isNaN(Date.parse(from))) return res.status(400).json({ message: "Invalid from date." });
      if (to && Number.isNaN(Date.parse(to))) return res.status(400).json({ message: "Invalid to date." });
      filter.startsAt = { $gt: new Date(), ...(from ? { $gte: new Date(from) } : {}), ...(to ? { $lte: new Date(to) } : {}) };
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.ticketPrice = {};
      if (minPrice !== undefined) filter.ticketPrice.$gte = Number(minPrice);
      if (maxPrice !== undefined) filter.ticketPrice.$lte = Number(maxPrice);
    }
    const events = await Event.find(filter).sort({ startsAt: 1 });
    res.json(events);
  } catch (error) { next(error); }
});
router.get("/", async (_req, res, next) => {
  try { res.json(await Event.find({ startsAt: { $gt: new Date() } }).sort({ startsAt: 1 })); }
  catch (error) { next(error); }
});
router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const event = await Event.create(req.body);
    res.status(201).json(event);
  } catch (error) { next(error); }
});
router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!event) return res.status(404).json({ message: "Event not found." });
    res.json(event);
  } catch (error) { next(error); }
});
router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });
    res.json({ message: "Event deleted." });
  } catch (error) { next(error); }
});
router.post("/:id/add-seats", protect, adminOnly, async (req, res, next) => {
  try {
    const seats = Number(req.body.seats);
    if (!Number.isInteger(seats) || seats < 1) return res.status(400).json({ message: "Seats must be a whole number of at least 1." });
    const event = await Event.findByIdAndUpdate(req.params.id, { $inc: { availableSeats: seats } }, { new: true });
    if (!event) return res.status(404).json({ message: "Event not found." });
    res.json(event);
  } catch (error) { next(error); }
});
module.exports = router;
