const express = require("express");
const router = express.Router();
const apiService = require("../services/apiService");
const { isRole } = require("../middleware/auth");

router.get("/dashboard", isRole(["patient"]), async (req, res) => {
  try {
    const appointments = await apiService.getMyAppointments(req.session.token);
    res.render("patient/dashboard", { user: req.session.user,appointments});
    } 
    catch (error) {
        res.render("patient/dashboard", { user: req.session.user, appointments: [], error: "Could not load appointments"});
    }
});

router.get("/book-appointment", isRole(["patient"]), (req, res) => {
  res.render("patient/book-appointment", { user: req.session.user, success: null, error: null});
});

router.post("/book-appointment", isRole(["patient"]), async (req, res) => {
  try {
    const { appointmentDate, timeSlot } = req.body;
    await apiService.bookAppointment( req.session.token, appointmentDate, timeSlot );
    res.render("patient/book-appointment", { user: req.session.user, success: "Appointment booked successfully!", error: null });
    }
    catch (error) {
        res.render("patient/book-appointment", {user: req.session.user, success: null, error: error.response?.data?.error || "Failed to book appointment"});
    }
});

router.get("/appointments", isRole(["patient"]), async (req, res) => {
  try {
    const appointments = await apiService.getMyAppointments(req.session.token);
    res.render("patient/appointments", { user: req.session.user, appointments });
    } 
    catch (error) {
        res.render("patient/appointments", { user: req.session.user, appointments: [], error: "Could not load appointments" });
    }
});

router.get("/appointments/:id", isRole(["patient"]), async (req, res) => {
  try {
    const appointment = await apiService.getAppointmentDetails( req.session.token, req.params.id);
    res.render("patient/appointment-details", { user: req.session.user, appointment });
    }
    catch (error) {
        res.redirect("/patient/appointments");
    }
});

module.exports = router;