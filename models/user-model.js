const mongoose =  require("mongoose");
const emailValidator = require("email-validator");
const passwordValidator = require("password-validator");


const userSchema = mongoose.Schema({
    fullname:{
        type:String,
        required:true,
        trim:true,
        minlength:3,
        maxlength:50,
    },
    email:{
        type:String,
        required:true,
        unique:true,
    },
    password:{
        type:String,
        required:true,
        minlength:8,
    },
    cart:{
        type:Array,
        default:[]
    },
   order:{
    type:Array,
    default:[]
   },
  contact:Number,
  picture:String
})

module.exports = mongoose.model("user", userSchema);