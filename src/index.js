const express = require("express");
const cors = require("cors");
const router = require("./routes");
const serverConfig = require("./config/server-config");

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

app.listen(serverConfig.Base.PORT, () =>
  console.log(`Server is running at port :  ${serverConfig.Base.PORT}`),
);
