const { Op } = require("sequelize");
const CrudRepository = require("./crud.repository");
const { User } = require("../models");

class UserRepository extends CrudRepository {

  constructor() {
    super(User);
  }

  async getUsersByFilter(data) {

    let filter = {};


    if (data.name) {
      filter.name = {
        [Op.iLike]: `%${data.name}%`,
      };
    }
    if (data.country) {

      filter.country = data.country;

    }

    if (data.status) {
      filter.status = data.status;
    }


    if (data.email) {
      filter.email = {
        [Op.iLike]: `%${data.email}%`,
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

      filter.createdAt = {
        [Op.between]: [
          convertStart(data.fromDate),
          convertEnd(data.toDate)
        ],
      };
    }



    const page = Number(data.page) || 1;
    const limit = Number(data.limit) || 10;

    const offset = (page - 1) * limit;


    const result = await User.findAndCountAll({

      where: filter,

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


  async countUsersCurrentMonth(country) {

    try {

      const now = new Date();

      const startOfMonth = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        1
      ));

      const startOfNextMonth = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth() + 1,
        1
      ));

      let whereCondition = {

        createdAt: {

          [Op.gte]: startOfMonth,
          [Op.lt]: startOfNextMonth

        }

      };


      if (country) {

        whereCondition.country = country;

      }

      const count = await User.count({

        where: whereCondition

      });

      return count;

    } catch (error) {

      throw error;

    }

  }


  async countUsersYearMonthWise(country) {

    try {

      const now = new Date();

      const year = now.getUTCFullYear();

      const currentMonth = now.getUTCMonth();

      const result = [];

      for (let month = 0; month <= currentMonth; month++) {

        const startDate = new Date(Date.UTC(year, month, 1));

        const endDate = new Date(Date.UTC(year, month + 1, 1));

        let whereCondition = {

          createdAt: {

            [Op.gte]: startDate,
            [Op.lt]: endDate

          }

        };

        if (country) {

          whereCondition.country = country;

        }

        const count = await User.count({

          where: whereCondition

        });

        result.push({

          month: month + 1,

          count: count

        });

      }

      return result;

    }

    catch (error) {

      throw error;

    }

  }

}

module.exports = UserRepository;