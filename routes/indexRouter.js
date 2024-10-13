const express = require("express");
const router =  express.Router();
const {isLoggedin} = require("../middlwares/isLoggedin");
const productModel = require("../models/product-model");
const userModel = require("../models/user-model");

router.get("/",(req,res) => {
let error = req.flash("error");
  res.render("index",{error});
})
router.get("/shop", isLoggedin, async(req,res) => {
  let products = await productModel.find();
  res.render("shop",{products});
})
router.get("/addtocart/:productId",isLoggedin,async(req,res) => {
  let user = await userModel.findOne({email:req.user.email});
  user.cart.push(req.params.productId);
  
})


module.exports = router;