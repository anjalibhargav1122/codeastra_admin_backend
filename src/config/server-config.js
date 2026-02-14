const dotenv = require("dotenv");

dotenv.config();

module.exports = {
    Base: {
        PORT: process.env.PORT
    },
    Bcrypt: {
        SALT_ROUNDS: process.env.SALT_ROUNDS
    },
    JWT: {
        SECRET: process.env.JWT_SECRET,
        EXPIRY: process.env.JWT_EXPIRY
    },
    Redis: {
        HOST: process.env.HOST,
        PORT: process.env.CONNECTION_PORT,
        PASSWORD: process.env.PASSWORD
    },
    Email: {
        CONNECTION_STRING: process.env.CONNECTION_STRING,
        FROM: process.env.FROM
    },
};
