require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const complaintsRoute = require("./routes/complaints");
const aiRoute = require("./routes/ai");
const usersRoute = require("./routes/users");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/complaints", complaintsRoute);
app.use("/api/ai", aiRoute);
app.use("/api/users", usersRoute);

// Health check endpoint for Render deployment
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Backend is running successfully" });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/complaint_system")
  .then(() => {
    console.log("MongoDB Connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.log(err));
