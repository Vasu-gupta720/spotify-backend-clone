const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username :{
        type : String,
        required : true,
        unique : true,
    },
    email : {
        type : String,
        unique : true,
        trim : true,
        lowercase : true
    },
    password : {
        type : String,
        required : true,
        minlength : 6
    }, 
    role : {
        type : String,
        enum : ["user" , "artist"],
        default : "user",
    }
})


const userModel = mongoose.model("user" , userSchema);


module.exports = userModel