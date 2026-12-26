const ConferenceAgenda = require("../models/ConferenceAgenda");
const { getEventBranding, getDayDateForNumber } = require("../utils/eventBranding");

// Get all agenda items
exports.getAgendas = async (req, res) => {
  try {
    const [agendas, branding] = await Promise.all([
      ConferenceAgenda.find({ isActive: true }).sort({ order: 1, createdAt: 1 }),
      getEventBranding(),
    ]);
    const synced = agendas.map((item, idx) => {
      const obj = typeof item.toObject === "function" ? item.toObject() : { ...item };
      const dayMatch = String(obj.day || "").match(/(\d+)/);
      const dayNum = dayMatch ? parseInt(dayMatch[1], 10) : idx + 1;
      const dynamicDate = getDayDateForNumber(dayNum, branding, true);
      if (obj.day && /\b20\d{2}\b/.test(obj.day)) {
        obj.day = obj.day.replace(/\d{1,2}\s+[A-Za-z]+\s+20\d{2}/gi, dynamicDate).replace(/\b20\d{2}\b/g, branding.year);
      }
      if (obj.shortTitle && /\b20\d{2}\b/.test(obj.shortTitle)) {
        obj.shortTitle = obj.shortTitle.replace(/\d{1,2}\s+[A-Za-z]+\s+20\d{2}/gi, dynamicDate).replace(/\b20\d{2}\b/g, branding.year);
      }
      return obj;
    });
    res.status(200).json({
      success: true,
      data: synced,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching agenda",
      error: error.message,
    });
  }
};

// Create a new agenda item (Day)
exports.createAgenda = async (req, res) => {
  try {
    const agenda = await ConferenceAgenda.create(req.body);
    res.status(201).json({
      success: true,
      data: agenda,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Error creating agenda",
      error: error.message,
    });
  }
};

// Update an agenda item
exports.updateAgenda = async (req, res) => {
  try {
    const agenda = await ConferenceAgenda.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!agenda) {
      return res.status(404).json({ success: false, message: "Agenda not found" });
    }
    res.status(200).json({
      success: true,
      data: agenda,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Error updating agenda",
      error: error.message,
    });
  }
};

// Delete an agenda item
exports.deleteAgenda = async (req, res) => {
  try {
    const agenda = await ConferenceAgenda.findByIdAndDelete(req.params.id);
    if (!agenda) {
      return res.status(404).json({ success: false, message: "Agenda not found" });
    }
    res.status(200).json({
      success: true,
      message: "Agenda deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Error deleting agenda",
      error: error.message,
    });
  }
};

// Bulk create/update (Optional, for easy seeding/initial setup)
exports.bulkUpdateAgenda = async (req, res) => {
  try {
    const { agendas } = req.body;
    // This is a simple implementation, you might want to use bulkWrite for better performance
    await ConferenceAgenda.deleteMany({}); // Clear existing if requested or handle merge logic
    const createdAgendas = await ConferenceAgenda.insertMany(agendas);
    res.status(200).json({
      success: true,
      data: createdAgendas,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Error in bulk update",
      error: error.message,
    });
  }
};
