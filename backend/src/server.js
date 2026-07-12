require("dotenv").config();
const createApp = require("./app");
const initDatabase = require("./db/init");

initDatabase();

const app = createApp();
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`KALO backend listening on http://localhost:${PORT}`);
});
