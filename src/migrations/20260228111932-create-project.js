"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("projects", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      name: {
        type: Sequelize.STRING(50),
        allowNull: false,
        validate: {
          len: {
            args: [3, 50],
            msg: "Project name must be between 3 and 50 characters long",
          },
        },
      },
      logoUrl: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      description: {
        type: Sequelize.STRING(1000),
        allowNull: false,
        validate: {
          len: {
            args: [5, 1000],
            msg: "Description must be between 5 and 1000 characters long",
          },
        },
      },
      assignedDomain: {
        type: Sequelize.STRING(100),
        allowNull: true,
        unique: true,
      },
      objectStoreUrl: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      isPublished:{
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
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
    await queryInterface.dropTable("projects");
  },
};
