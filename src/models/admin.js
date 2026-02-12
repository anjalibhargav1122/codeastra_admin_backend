"use strict";
const { Model } = require("sequelize");
const { enums } = require("../utils/enums");
const { ServerConfig } = require("../config");
const bcrypt = require("bcrypt");

module.exports = (sequelize, DataTypes) => {
  class Admin extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Admin.init(
    {
      name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          len: {
            args: [2, 50],
            msg: "Name must be between 2 and 50 characters long.",
          },
        },
      },

      email: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: {
            msg: "Please provide a valid email address.",
          },
        },
      },

        password: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          is: {
            args: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,200}$/,
            msg: "Password must be 8-50 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character.",
          },
          len: {
            args: [8, 200],
            msg: "Password must be between 8 and 200 characters long",
          },
        },
      },

      profile: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
      },

      token: {
        type: DataTypes.STRING(255),
        allowNull: true,
        defaultValue: null,
      },

      type: {
        type: DataTypes.ENUM(...enums.adminType),
        allowNull: false,
        defaultValue: "admin",
      },

      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "Admin",
      tableName: "admins",
    },
  );

  Admin.beforeCreate(async (admin) => {
    const encryptedPassword = await bcrypt.hash(
      admin.password,
      Number(ServerConfig.SALT_ROUNDS),
    );
    admin.password = encryptedPassword;
  });

  return Admin;
};
