const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { Router } = require("express");
const { userModel, courseModel, purchaseModel } = require("../db");
const userRouter = Router();
const { z } = require("zod");
const { JWT_USER_PASSWORD } = require("../config");
const { userMiddleware } = require("../middlewares/user");

userRouter.post("/signup", async function(req, res){

    const requiredBody = z.object({
        email: z.string().min(3).max(20).email(),
        password: z.string().min(3).max(10),
        firstName: z.string().min(3).max(40),
        lastName: z.string().min(3).max(30)
    })

    const parsedDataWithSuccess = requiredBody.safeParse(req.body);

    if(!parsedDataWithSuccess.success){
        res.json({
            message: "Incorrect Format",
            error: parsedDataWithSuccess.error
        });
        return;
    }

    const { email, password, firstName, lastName } = req.body;

    let errorThrown = false;

    try{
    const hashedPassword = await bcrypt.hash(password, 5);
    console.log(hashedPassword); 

        await userModel.create({
            email: email,
            password: hashedPassword,
            firstName: firstName,
            lastName: lastName
        })
    }catch(e){
        res.json({
            message: "User already exists"
        })
        errorThrown = true;
    }

    if(!errorThrown){
        res.json({
            message: "Signup successed"
        })
    }

});

userRouter.post("/signin", async function(req, res){
    const { email, password } = req.body;

    const user = await userModel.findOne({
        email: email,
    })

    const passwordMatch = bcrypt.compare(password, user.password)

    if(user && passwordMatch){
        const token = jwt.sign({
            id: user._id
        }, JWT_USER_PASSWORD);

        res.json({
            token: token
        })
    }else{
        res.status(403).json({
        message: "Incorrect Credentials"
    })
    }
});

userRouter.get("/purchases", userMiddleware, async function(req, res){
    const userId = req.userId;
    const purchases = await purchaseModel.find({
        userId
    })  

    const courseData = await courseModel.find({
        _id: {$in: purchases.map(x => x.courseId) }
    })

    res.json({
        purchases,
        courseData
    })
});

module.exports = {
    userRouter: userRouter
}