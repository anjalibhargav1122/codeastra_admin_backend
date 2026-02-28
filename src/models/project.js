"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Project extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Project.belongsTo(models.User, { foreignKey: "userId"});
    }
  }
  Project.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          len: {
            args: [3, 50],
            msg: "Project name must be between 3 and 50 characters long",
          },
        },
      },
      logoUrl: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      description: {
        type: DataTypes.STRING(1000),
        allowNull: false,
        validate: {
          len: {
            args: [5, 1000],
            msg: "Description must be between 5 and 1000 characters long",
          },
        },
      },
      assignedDomain: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true,
      },
      objectStoreUrl: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      isPublished: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "Project",
      tableName: "projects",
    }
  );
  return Project;
};
