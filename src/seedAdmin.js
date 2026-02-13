const { Admin } = require("./models");

async function seed() {
  await Admin.create({
    name: "Nitin",
    email: "sahunitin900@gmail.com",
    password: "Admin@123",
    type: "admin"
  });

  console.log("Admin inserted successfully");
}

seed();