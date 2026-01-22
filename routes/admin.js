const { Router } = require("express");
const adminRouter = Router();
const { z } = require("zod");
const bcrypt = require("bcrypt");
const { adminModel, courseModel } = require("../db");
const jwt = require("jsonwebtoken");
const { JWT_ADMIN_PASSWORD } = require("../config");
const { adminMiddleware } = require("../middlewares/admin");


adminRouter.post("/signup", async function(req, res){

    const requiredBody = z.object({
        email: z.string().min(3).max(30).email(),
        password: z.string().min(6).max(10),
        firstName: z.string().min(3).max(20),
        lastName: z.string().min(3).max(20)
    })

    const parsedDataWithSuccess = requiredBody.safeParse(req.body);

    if(!parsedDataWithSuccess.success){
        res.json({
            message: "Incorrect format",
            error: parsedDataWithSuccess.error
        });
        return;
    }

   

    const { email, password, firstName, lastName } = req.body;

    let errorThrown = false;

    try{
    const hashedPassword = await bcrypt.hash(password, 5);
    console.log(hashedPassword);

        await adminModel.create({
                email: email,
                password: hashedPassword,
                firstName: firstName,
                lastName: lastName
        })
    }catch(e){
        res.json({
            message: "User already exist"
        });
        errorThrown = true;
    }

    if(!errorThrown){
        res.json({
        message: "Signup successed"
    })
    } 
});

adminRouter.post("/signin", async function(req, res){
    const { email, password } = req.body;

    const admin = await adminModel.findOne({
        email: email,
    })

    const passwordMatch = bcrypt.compare(password, admin.password);
    if(admin && passwordMatch){
        const token = jwt.sign({
            id: admin._id
        }, JWT_ADMIN_PASSWORD);

        res.json({
            token: token
        })
    }else{
        res.status(403).json({
            message: "Incorrect Credentials"
        })
    }
});

adminRouter.post("/course", adminMiddleware, async function(req, res){
    const adminId = req.userId;

    const { title, description, imageUrl, price } = req.body;

    const course = await courseModel.create({
        title: title,
        description: description,
        imageUrl: imageUrl,
        price: price,
        creatorId: adminId
    })

    res.json({
        message: "course created",
        courseId: course._id
    })
});

adminRouter.put("/course", adminMiddleware, async function(req, res){
    const adminId = req.userId;

    const { title, description, imageUrl, price, courseId } = req.body;
    
    const course = await courseModel.updateOne({
        _id: courseId,
        creatorId: adminId
    },{
        title: title, 
        description: description,
        imageUrl: imageUrl,
        price: price
    })

    res.json({
        message: "course updated",
        courseId: course._id 
    })
});

adminRouter.get("/course/all", adminMiddleware, async function(req, res){
    const adminId = req.userId;

    const courses = await courseModel.find({
        creatorId: adminId
    });

    res.json({
        message: "course updated",
        courses
    })
});

module.exports = {
    adminRouter: adminRouter
}