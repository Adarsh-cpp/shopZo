const mongoose =  require("mongoose");

const productSchema = mongoose.Schema({
    image:Buffer,
    name:String,
    price:Number,
    discount:{
        type:Number,
        default:0
    },
    bgColor:String,
    panelColor:String,
    textColor:String,
    count:{
        type:Number,
        default:1
    }
})

module.exports = mongoose.model("product", productSchema);