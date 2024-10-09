const express = require("express");
const router = express.Router();
const ownerModel = require("../models/owner-model")

router.get("/",(req,res) => {
  res.send("aaaaaaaaaa");
})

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

module.exports = router;