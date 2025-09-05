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
  
  router.get("/order", isLoggedin, async (req, res) => {
    try {
      // Fetch the user based on their email
      let user = await userModel.findOne({ email: req.user.email }).populate('order.productId');  // Populate productId for easier access
  
      if (!user) {
        req.flash("error", "User not found");
        return res.redirect("/");
      }
  
      // Extract the orders array from the user
      // console.log(user.order)
      let orders = user.order;  // This includes both the product and order details
  
      // Create an array of objects containing both product and order details
      let orderDetails = [];
      for (let i = 0; i < orders.length; i++) {
        let product = await productModel.findById(orders[i].productId);  // Get product details by productId
        
        // Construct the order details object containing both product and order information
        if(product !== null){
          orderDetails.push({
            product: product,  // Product details like name, price, etc.
            orderInfo: {
              name: orders[i].name,
              contact: orders[i].contact,
              altcontact: orders[i].altcontact,
              country: orders[i].country,
              state: orders[i].state,
              city: orders[i].city,
              address: orders[i].address,
              landmark: orders[i].landmark,
              pincode: orders[i].pincode
            }
          });
        }
      }
      // Render the order page and pass both product and order information
      res.render("order", { orderDetails: orderDetails });
    } catch (err) {
      console.error(err);
      req.flash("error", "Something went wrong while fetching your orders.");
      res.redirect("/");
    }
  });
  

router.get("/checkoutform/:productIds", isLoggedin, async(req,res) => {
 let productIdString = req.params.productIds;

  res.render("checkoutForm",{productIdString:productIdString});
  })

  router.post("/orderconfirmed/:productIdString", isLoggedin, async (req, res) => {
    try {
      // Extract the user details from req.body
      let { name, contact, altcontact, country, state, city, address, landmark, pincode } = req.body;
  
      // Find the user by their email (assuming req.user contains logged in user's details)
      const user = await userModel.findOne({ email: req.user.email });
      if (!user) {
        req.flash("error", "User not found");
        return res.redirect("/");
      }
  
      // Extract the product IDs from the URL param and convert to array
      let productIds = req.params.productIdString.split(",");
  
      // Add the order details for each product (you can also add product info here if needed)
      productIds.forEach(productId => {
        user.order.push({
          productId: productId,
          name: name,
          contact: contact,
          altcontact: altcontact,
          country: country,
          state: state,
          city: city,
          address: address,
          landmark: landmark,
          pincode: pincode
        });
      });
  
      // Save the user with the new order data
      await user.save();
  
      // Redirect to the order confirmed page
      res.render("orderConfirmed");  // You can add a success message here
    } catch (err) {
      console.error(err);
      req.flash("error", "Something went wrong");
      res.redirect("/");
    }
  });



module.exports = router;