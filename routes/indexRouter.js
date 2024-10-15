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


router.get('/cart', isLoggedin, async (req, res) => {
  try {
    const user = await userModel.findOne({ email: req.user.email }).populate('cart.productId'); // Populate product details
    if (!user) {
      return res.status(404).send('User not found');
    }

    res.render('cart', { products: user.cart || [] });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).send('Server error');
  }
});

router.post('/addtocart/:productId', isLoggedin, async (req, res) => {
  const { productId } = req.params; 

  try {
    const user = await userModel.findOne({ email: req.user.email }); 
    if (!user) {
      return res.status(404).send('User not found');
    }

    const cartItem = user.cart.find(item => item.productId.equals(productId));
    if (cartItem) {
      cartItem.count += 1;
    } else {
      user.cart.push({ productId, count: 1 });
    }

    await user.save(); 
    res.redirect('/shop'); 
  } catch (error) {
    console.error('Error adding product to cart:', error);
    res.status(500).send('Server error');
  }
});


router.post('/removefromcart/:productId', isLoggedin, async (req, res) => {
  const { productId } = req.params;

  try {
      const user = await userModel.findOne({ email: req.user.email }); 
      if (!user) {
          return res.status(404).send('User not found');
      }
      user.cart = user.cart.filter(item => item.productId.toString() !== productId);
      await user.save(); 
      res.redirect('/cart'); 
  } catch (error) {
      console.error('Error removing product from cart:', error);
      res.status(500).send('Server error');
  }
});

router.post("/countincrement/:productId",isLoggedin, async(req,res) => {
try{
  let user = await userModel.findOne({email:req.user.email})
  let product = user.cart.filter(item => item.productId.toString() === req.params.productId)
  product[0].count += 1;
  await user.save();
  res.redirect("/cart");
}
catch(error){
  res.status(500).send("Server Error");
}
})


router.post("/countdecrement/:productId",isLoggedin, async(req,res) => {
  try{
    let user = await userModel.findOne({email:req.user.email})
    let product = user.cart.filter(item => item.productId.toString() === req.params.productId)
    product[0].count -= 1;
    await user.save();
    res.redirect("/cart");
  }
  catch(error){
    res.status(500).send("Server Error");
  }
  })
  




module.exports = router;