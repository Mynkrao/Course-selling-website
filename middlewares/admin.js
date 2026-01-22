 const jwt = require("jsonwebtoken");
 const { JWT_ADMIN_PASSWORD } = require("../config")

 function adminMiddleware(req, res, next) {
    const token = req.headers.token;
    const decoded = jwt.verify(token, JWT_ADMIN_PASSWORD);

    if (decoded) {
        req.userId = decoded.id;
        next()
    } else {
        res.status(403).json({
            message: "You are not signed in"
        })
    }

}

module.exports = {
    adminMiddleware: adminMiddleware
}
 


//  //"title": "Leaarn how to use sword",
//     "description": "In this course you learn how to use sword and its basics form.",
//     "imageUrl": "",
//     "price": 2999