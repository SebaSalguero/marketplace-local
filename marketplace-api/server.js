const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env")
});

const app = require("./src/app");
const pool = require("./src/db/database");



const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {

  try {

    const res = await pool.query("SELECT NOW()");

    console.log("PostgreSQL connected");
    console.log(res.rows[0]);

  } catch (error) {

    console.log(error);

  }

  console.log(`Server running on port ${PORT}`);

});