"use strict";

const { enums } = require('../utils/enums');

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("admins", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },

      name: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },

      email: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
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

      profile: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },

      token: {
        type: Sequelize.STRING(255),
        allowNull: true,
        defaultValue: null,
      },

      type: {
        type: Sequelize.ENUM(...enums.adminType),
        allowNull: false,
        defaultValue: enums.adminType[0],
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
    await queryInterface.dropTable("admins");
  },
};
