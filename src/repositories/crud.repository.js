const { StatusCodes } = require("http-status-codes");
const AppError = require("../utils/errors/app-error");


class CrudRepository {
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    try {
      const response = await this.model.create(data);
      return response;
    } catch (error) {
      throw error;
    }
  }

  async destroy(data) {
    const response = await this.model.destroy({
      where: {
        id: data,
      },
    });
    if (!response) {
      throw new AppError(
        ["Not resource found with the corresponding details"],
        StatusCodes.NOT_FOUND
      );
    }
    return response;
  }

  async get(data, message) {
    const response = await this.model.findByPk(data);
    if (!response || response == null) {
      throw new AppError(
        `No ${message ? message : "resource"
        } found related to the corresponding details`,
        StatusCodes.NOT_FOUND
      );
    }
    return response;
  }



  async getAll() {
    const response = await this.model.findAll();
    return response;
  }

  async update(id, data) {
    const response = await this.model.update(data, {
      where: {
        id: id,
      },
      individualHooks: true,
      returning: true,
    });
    if (!response) {
      throw new AppError(
        "No resource found related to the corresponding details",
        StatusCodes.NOT_FOUND
      );
    }
    return response;
  }
}

module.exports = CrudRepository;
