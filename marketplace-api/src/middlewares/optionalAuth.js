const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {

    console.log(process.env.JWT_SECRET);

  const authHeader =
    req.headers.authorization;

  if(!authHeader){

    req.user = null;
    return next();

  }

  try{

    const token =
      authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = decoded;

  }catch(error){

    console.log(error);

    req.user = null;

  }

  next();

};