const express = require("express");
const router = express.Router();
const ownerModel = require("../models/owner-model")


if(process.env.NODE_ENV === "development"){
  router.post("/owner", async (req,res) => {
    try{
      let {fullname,email,password} = req.body;
    
      let owner =  await ownerModel.findOne({email})
       if(owner) return res.status(400).send("Owner Already Exists");
       else{
        let createdOwner = ownerModel.create({
           fullname,
           email,
           password
         })
         res.send(createdOwner);
       }
    }
    catch(err){
      return res.status(500).send(err.message);
    }
    })
}

router.get("/admin",(req,res) => {
  let success = req.flash('success');
  res.render("createProducts",{success});
})

module.exports = router;