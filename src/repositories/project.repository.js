const CrudRepository = require("./crud.repository");
const { Project, User } = require("../models");
const { Op } = require("sequelize");

class ProjectRepository extends CrudRepository {

  constructor() {
    super(Project);
  }


  async getProjectCountByUserId(userId) {

    try {

      const count = await Project.count({
        where: {
          userId: userId
        }
      });

      return { projectCount: count };

    }

    catch (error) {

      console.log(error);

      throw {
        explanation: ["Failed to count projects"],
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR
      };

    }

  }

  async getProjectsByUser(data) {

    let projectFilter = {};
    let userFilter = {};

    if (data.userId) {
      projectFilter.userId = data.userId;
    }

    if (data.projectName) {
      projectFilter.name = {
        [Op.iLike]: `%${data.projectName}%`,
      };
    }

    if (data.status) {
      projectFilter.status = data.status;
    }

    if (data.userName) {
      userFilter.name = {
        [Op.iLike]: `%${data.userName}%`,
      };
    }

    if (data.fromDate && data.toDate) {

      const convertStart = (date) => {
        const [day, month, year] = date.split("-");
        return new Date(year, month - 1, day, 0, 0, 0);
      };

      const convertEnd = (date) => {
        const [day, month, year] = date.split("-");
        return new Date(year, month - 1, day, 23, 59, 59);
      };

      projectFilter.createdAt = {
        [Op.between]: [
          convertStart(data.fromDate),
          convertEnd(data.toDate)
        ],
      };

    }

    const page = Number(data.page) || 1;
    const limit = Number(data.limit) || 10;
    const offset = (page - 1) * limit;

    const result = await Project.findAndCountAll({

      where: projectFilter,

      include: [
        {
          model: User,
          where: userFilter,
          attributes: ["name"],
        }
      ],

      limit: limit,
      offset: offset,

      order: [["createdAt", "DESC"]],

    });

    return {

      rows: result.rows,

      totalRecords: result.count,

      totalPages: Math.ceil(result.count / limit),

      currentPage: page,

      limit: limit,

    };

  }

}

module.exports = ProjectRepository;
