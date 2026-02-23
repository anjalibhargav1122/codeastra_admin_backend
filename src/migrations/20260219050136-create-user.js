"use strict";

const { enums } = require("../utils/enums");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("users", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      name: {
        type: Sequelize.STRING(50),
        allowNull: false,
        validate: {
          len: {
            args: [3, 50],
            msg: "Full name must be between 3 and 50 characters long",
          },
        },
      },
      profile: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      email: {
        type: Sequelize.STRING(35),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: {
            args: true,
            msg: "Invalid email format",
          },
        },
      },
      country: {
        type: Sequelize.ENUM(enums.countries),
        allowNull: false,
      },
      countryCode: {
        type: Sequelize.STRING(5),
        allowNull: false,
      },
      contactNo: {
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true,
        validate: {
          min: {
            args: 7,
            msg: "Phone number must be at least 7 digits long",
          },
          max: {
            args: 20,
            msg: "Phone number can be at most 20 digits long",
          },
        },
      },
      password: {
        type: Sequelize.STRING(255),
        allowNull: false,
        validate: {
          is: {
            args: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,200}$/,
            msg: "Password must be 8-50 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character.",
          },
        },
      },
      registeredBy: {
        type: Sequelize.ENUM(enums.registered_via),
        allowNull: false,
        defaultValue: enums.registered_via.includes("email")
          ? "email"
          : enums.registered_via[0],
      },
      token: {
        type: Sequelize.STRING(255),
        allowNull: true,
        defaultValue: null,
      },
      isVerified: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("users");
  },
};
