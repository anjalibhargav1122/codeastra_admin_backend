const { Admin } = require("./models");

async function seed() {
  await Admin.create({
    name: "Nitin",
    email: "dewepe4926@manupay.com",
    password: "Admin@123",
    type: "admin"
  });

  console.log("Admin inserted successfully");
}

seed();