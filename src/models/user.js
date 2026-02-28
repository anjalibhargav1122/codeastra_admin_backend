"use strict";
const { Model } = require("sequelize");
const { enums } = require("../utils/enums");
const bcrypt = require("bcrypt");
const serverConfig = require("../config/server-config");

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
       User.hasMany(models.Project, { foreignKey: "userId" });
    }
  }
  User.init(
    {
      name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          len: {
            args: [3, 50],
            msg: "Full name must be between 3 and 50 characters long",
          },
        },
      },
      profile: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING(35),
        allowNull: false,

        unique: {
          args: true,
          msg: "An account already exists with this email",
        },
        validate: {
          isEmail: {
            args: true,
            msg: "Invalid email format",
          },
          len: {
            args: [5, 35],
            msg: "Email must be between 5 and 35 characters long",
          },
        },
      },
      country: {
        type: DataTypes.ENUM(enums.countries),
        allowNull: false,
      },
      countryCode: {
        type: DataTypes.STRING(5),
        allowNull: false,
        validate: {
          len: {
            args: [2, 5],
            msg: "Country phone code must be between 2 and 5 characters long",
          },
        },
      },
      contactNo: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: {
          args: true,
          msg: "An account already exists with this phone number",
        },
        validate: {
          len: {
            args: [7, 20],
            msg: "Phone number must be between 7 and 20 characters long",
          },
          isNumeric: {
            args: true,
            msg: "Phone number must contain only digits",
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
      registeredBy: {
        type: DataTypes.ENUM(enums.registered_via),
        allowNull: false,
        defaultValue: enums.registered_via.includes("email")
          ? "email"
          : enums.registered_via[0],
      },
      token: {
        type: DataTypes.STRING(255),
        allowNull: true,
        defaultValue: null,
      },
      isVerified: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "User",
      tableName: "users",
    }
  );

  User.beforeCreate(function encrypt(user) {
    const encryptedPassword = bcrypt.hashSync(
      user.password,
      +serverConfig.Bcrypt.SALT_ROUNDS
    );
    user.password = encryptedPassword;
  });
  return User;
};
