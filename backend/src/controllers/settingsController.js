const Setting = require("../models/Setting");
const { validateSettingsPayload } = require("../utils/validators");

const get = (req, res) => {
  res.json({ data: Setting.get() });
};

const update = (req, res) => {
  validateSettingsPayload(req.body);
  const settings = Setting.update(req.body);
  res.json({ data: settings });
};

module.exports = { get, update };
