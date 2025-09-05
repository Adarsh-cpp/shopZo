const express = require("express");
const app =  express();

const cookieParser =require("cookie-parser");
const path = require("path");
const db = require("./config/mongodb-connection");
const expressSession = require("express-session");
const flash = require("connect-flash");

const indexRouter = require("./routes/indexRouter");
const productRouter = require("./routes/productRouter");
const userRouter = require("./routes/userRouter");
const ownerRouter = require("./routes/ownerRouter");

require("dotenv").config();


app.use(express.json());
app.use(express.urlencoded({ extended:true}));
app.use(express.static(path.join(__dirname,"public")));
app.use(cookieParser());
app.use(expressSession({resave:false,saveUninitialized:false,secret:process.env.EXPRESSION_SESSION_SECRET}));
app.use(flash());
app.set("view engine","ejs");


app.use("/",indexRouter);
app.use("/product",productRouter);
app.use("/user",userRouter);
app.use("/owner",ownerRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server on ${PORT}`));