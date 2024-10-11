const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("../models/user-model");
const {generateToken} = require("../utils/generateToken");



module.exports.registerUser = async (req,res) => {
    try{
      let {fullname, email, password} = req.body;

      let user = await userModel.findOne({email});
      if(user){
        req.flash("error","User already exists");
        return res.redirect("/");
      }
    
    bcrypt.genSalt(10,(err,salt) => {
      if(err) return res.status(500).send(err.message);
      else{
        bcrypt.hash(password,salt, async(err,hash) => {
          if(err) return res.status(500).send(err.message);
          else{
            let user = await userModel.create({
              fullname,
              email,
              password:hash
            })
           
            req.session.isNewUser = true;  //To allow newly signed up user

            let token = generateToken(user);
            res.cookie("token",token);
            res.redirect("/shop");
          }
        })
      }
    })
  
     
    }
    catch(err){
      res.status(500).json({error:err.message});
    }
  
  }

module.exports.loginUser = async (req,res) => {
  let {email,password} = req.body;

  let user = await userModel.findOne({email});
  if(!user){
   req.flash("error", "Something went wrong");
   res.redirect("/");
  }

  else{
  bcrypt.compare(password,user.password,(err,result) => {
    if(result){
        let token = generateToken(user);
        res.cookie("token",token);
        res.redirect("/shop");
    }
    else{
      req.flash("error", "Something went wrong");
      res.redirect("/");
    }
  })
}
}

module.exports.logoutUser = (req,res) => {
  res.cookie("token"," ");
 return res.redirect("/");
}
  