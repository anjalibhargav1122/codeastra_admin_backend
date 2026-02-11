const CrudRepository = require("./crud-repository");
const { Admin } = require("../models");

class AdminRepository extends CrudRepository {
  constructor() {
    super(Admin);
  }

}

module.exports = AdminRepository;