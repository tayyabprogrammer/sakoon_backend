import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  firstname: {type: String, required: true},
  lastname: {type: String, required: true},
  profilepic: {type: String, default: ""},
  profilepicpublicid: {type: String, default: ""},
  email: {type: String, required: true, unique: true},
  password: {type: String, required: true},
  role:{
    type:String,
    enum:["user","admin"],
    default:"user"
  },
  token: {type: String, default: null},
  isVerified: {type: Boolean, default: false},
  isLoggedin: {type: Boolean, default: false},
  otp: {type: String, default: null},
  otpExpiry: {type: String, default: null},
  address: {type: String},
  city: {type: String},
  ZipCode: {type: String},
  PhoneNo: {type: String},
},{timestamps: true})

export const User=mongoose.model('user',userSchema)