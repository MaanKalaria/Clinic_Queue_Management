const express = require("express");
const router = express.Router();
const apiService = require("../services/apiService");
const { isRole } = require("../middleware/auth");

router.get("/dashboard", isRole(["receptionist"]), async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const date = req.query.date || today;

    const queue = await apiService.getDailyQueue(req.session.token, date);
    res.render("receptionist/dashboard", { user: req.session.user, queue, selectedDate: date});
    }
    catch (error) {
        res.render("receptionist/dashboard", { user: req.session.user, queue: [], selectedDate: new Date().toISOString().split("T")[0], error: "Could not load queue" });
    }
});

router.post("/queue/:id/status", isRole(["receptionist"]), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await apiService.updateQueueStatus(req.session.token, id, status);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.response?.data?.error || "Failed to update status",
    });
  }
});

module.exports = router;