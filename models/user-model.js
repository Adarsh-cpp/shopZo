const mongoose =  require("mongoose");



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
    order:{
        type:Array,
        default:[]
    },
    cart: [{
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'product', 
          required: true
        },
        count: {
          type: Number,
          required: true,
          default: 1,
          min: 1,
          max: 25
        }
      }],      
  contact:Number,
  picture:String
})

module.exports = mongoose.model("user", userSchema);