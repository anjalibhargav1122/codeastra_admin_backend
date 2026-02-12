"use strict";
const { Model } = require("sequelize");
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
      full_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          len: {
            args: [3, 50],
            msg: "Full name must be between 3 and 50 characters long",
          },
        },
      },
      profile_image_url: {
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
   
      phone_number: {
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
   
      jwt_token: {
        type: DataTypes.STRING(255),
        allowNull: true,
        defaultValue: null,
      },
      is_verified: {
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
      modelName: "Admin",
    }
  );

  Admin.beforeCreate(function encrypt(admin) {
    const encryptedPassword = bcrypt.hashSync(
      admin.password,
      +ServerConfig.Bcrypt.SALT_ROUNDS
    );
    admin.password = encryptedPassword;
  });
  return Admin;
};
