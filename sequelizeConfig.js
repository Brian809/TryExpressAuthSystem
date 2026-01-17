// import { Sequelize } from "sequelize";
const Sequelize = require('sequelize');

const sequelize = new Sequelize("sqlite:test.db");

sequelize.sync()
  .then(() => {
    console.log("Database & tables created!");
  });
module.exports = sequelize;