const { Router } = require("express");
const courseRouter = Router();
const { userMiddleware } = require("../middlewares/user");
const { purchaseModel, courseModel } = require("../db");

courseRouter.get("/preview", async function(req, res){
    const courses = await courseModel.find({});
    res.json({
        courses
    })
});

courseRouter.post("/purchase", userMiddleware, async function(req, res){
    const userId = req.userId;
    const courseId = req.body.courseId;

    await purchaseModel.create({
        userId,
        courseId
    })
    

    res.json({
        message: "You have successfully bought the course"
    })
 
})

module.exports = {
    courseRouter: courseRouter
}