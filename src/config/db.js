const { Sequelize } = require("sequelize");

const sequelize = new Sequelize("codeastra_admin", "nitin", "admin", {
  host: "localhost",
  dialect: "postgres",
});

sequelize
  .authenticate()
  .then(() => console.log("Database connected successfully."))
  .catch((err) => console.log("DB connection error: ", err));

module.exports = sequelize;
