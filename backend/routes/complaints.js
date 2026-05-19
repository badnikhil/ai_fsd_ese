const express = require("express");
const router = express.Router();
const { check, validationResult } = require("express-validator");
const auth = require("../middleware/auth");
const Complaint = require("../models/Complaint");

// Add Complaint
// POST /api/complaints
router.post(
  "/",
  [
    check("name", "Name is required").not().isEmpty(),
    check("email", "Please include a valid email").isEmail(),
    check("title", "Title is required").not().isEmpty(),
    check("description", "Description is required").not().isEmpty(),
    check("category", "Category is required").not().isEmpty(),
    check("location", "Location is required").not().isEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, title, description, category, location, status } = req.body;

    try {
      const newComplaint = new Complaint({
        name,
        email,
        title,
        description,
        category,
        location,
        status: status || "Pending",
      });

      const complaint = await newComplaint.save();
      res.json({ message: "Complaint stored successfully", complaint });
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  }
);

// Get All Complaints
// GET /api/complaints
router.get("/", async (req, res) => {
  try {
    let query = {};
    if (req.query.category) {
      query.category = req.query.category;
    }
    const complaints = await Complaint.find(query).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Search Complaint by Location
// GET /api/complaints/search?location=Ghaziabad
router.get("/search", async (req, res) => {
  try {
    const { location } = req.query;
    if (!location) {
      return res.status(400).json({ msg: "Location query parameter is required" });
    }
    const complaints = await Complaint.find({ location: { $regex: new RegExp(location, "i") } });
    res.json(complaints);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Update Complaint Status
// PUT /api/complaints/:id
router.put("/:id", async (req, res) => {
  const { status } = req.body;

  try {
    let complaint = await Complaint.findById(req.params.id);

    if (!complaint) return res.status(404).json({ msg: "Complaint not found" });

    if (status) complaint.status = status;

    await complaint.save();
    res.json(complaint);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Delete complaint
// DELETE /api/complaints/:id
router.delete("/:id", async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) return res.status(404).json({ msg: "Complaint not found" });

    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ msg: "Complaint removed" });
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Complaint not found" });
    }
    res.status(500).send("Server Error");
  }
});

module.exports = router;
