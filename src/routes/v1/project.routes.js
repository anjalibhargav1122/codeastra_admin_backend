const express = require("express");
const { ProjectController } = require("../../controllers");
const { ProjectMiddleware } = require("../../middlewares");

const router = express.Router();

router.get("/count/:userId", ProjectMiddleware.ValidateGetProjectCountByUserId, ProjectController.getProjectCountByUserId);


router.get("/", ProjectMiddleware.ValidateGetProjectsByUser, ProjectController.getProjectsByUser);
router.get(
    "/:projectId",
    ProjectMiddleware.ValidateGetProjectById,
    ProjectController.getProjectById,
);

module.exports = router;
