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
  let success = req.flash("success");
  res.render("shop",{products, success});
})


router.get("/cart", isLoggedin, async(req,res) => {
  let user = await userModel.findOne({email:req.user.email}).populate("cart");
  console.log(user.cart);
  res.render("cart",{products:user.cart});
})


// router.get("/addtocart/:productId",isLoggedin,async(req,res) => {
//   let user = await userModel.findOne({email:req.user.email});
//   user.cart.push(req.params.productId);
//   await user.save();
//   console.log(user.cart);
//   req.flash("success","Product added to cart");
//   res.redirect("/shop");
// })

router.get("/removefromcart/:productId", isLoggedin, async (req, res) => {
  try {
    // Find the user and remove the product from the cart array
    let user = await userModel.findOneAndUpdate(
      { email: req.user.email },  // Find the user by email
      { $pull: { cart: req.params.productId } },  // Remove the product from the cart
      { new: true }  // Return the updated document
    );
    req.flash("success", "Product removed from cart");
    res.redirect("/cart");
  } catch (err) {
    console.error(err);
    req.flash("error", "Something went wrong. Please try again.");
    res.redirect("/cart");
  }
});


router.get("/addtocart/:productId",isLoggedin, async(req,res) => {
  let user = await userModel.findOne({email:req.user.email});
  let products = user.cart;
 

  let repeatedId = null;

  products.forEach ((id) => {
    if(id === req.params.productId){
     repeatedId = id;
    }
  });
  
  if(repeatedId === req.params.productId){
    let index = products.indexOf(repeatedId);
    let repeatedProductId = user.cart[index];
   let repeatedProduct = await productModel.findOne({id:repeatedProductId});
   repeatedProduct.count++
    await repeatedProduct.save();
    await user.save();
    req.flash("success","Product added to cart");
    return res.redirect("/shop");
  }

  user.cart.push(req.params.productId);
  await user.save();
  req.flash("success","Product added to cart");
  res.redirect("/shop");
})



module.exports = router;