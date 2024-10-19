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
    const user = await userModel.findOne({ email: req.user.email }).populate('cart.productId');
    if (!user) {
      return res.status(404).send('User not found');
    }
   let totalPrice = 40;
   let itemPrice = 0;
   let itemDiscount = 0;
   let productIds = [];

    for(let i = 0; i < user.cart.length; i++){
        itemPrice = itemPrice + ((user.cart[i].productId.price) * user.cart[i].count);
        itemDiscount = itemDiscount + ((user.cart[i].productId.discount) * user.cart[i].count);
        productIds.push(user.cart[i].productId._id);

  }
  totalPrice = totalPrice + (itemPrice - itemDiscount);
 let idString = productIds.length > 0 ? productIds.join(',') : '';
    res.render('cart', { products: user.cart, itemPrice:itemPrice, itemDiscount:itemDiscount, totalPrice:totalPrice, idString:idString || [] });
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
    if(product[0].count > 0 ){
    product[0].count -= 1; 
    await user.save();
    res.redirect("/cart");
    }else{
      console.log("can not decrement any more");  
    }
  }
  catch(error){
    res.status(500).send("Server Error");
  }
  })
  
router.get("/order", isLoggedin, async(req,res) => {
  let user = await userModel.findOne({email: req.user.email});
  let products = [];
  for(let i = 0; i < user.order.length; i++){
  let product = await productModel.findById(user.order[i]);
  products.push(product);
  }
  res.render("order",{products: products});
})

router.get("/checkoutform/:productIds", isLoggedin, async(req,res) => {
 let productIdString = req.params.productIds
  res.render("checkoutForm",{productIdString:productIdString});
  })

router.get("/orderconfirmed/:productIdString", isLoggedin, async(req,res) => {
  const user = await userModel.findOne({email: req.user.email});
  if(!user){
    req.flash("error","User not found");
    return res.redirect("/");
  }

 let productIds = req.params.productIdString.split(",");
 for(let i = 0; i < productIds.length; i++){
  user.order.push(productIds[i]);
  await user.save();
 }
console.log(user);
    res.render("orderConfirmed");
  })



module.exports = router;