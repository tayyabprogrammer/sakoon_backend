import { User } from "../models/UserModel.js";
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { sendVerificationEmail } from "../EmailVerify/EmailVerify.js";
export const register= async(req,res)=>{
  console.log("Body received:", req.body);
  try {
    const {firstname,lastname,email,password}=req.body;
    if (!firstname || !lastname || !email || !password){
     return res.status(400).json({
        success: false,
        message: "All fields Required"
      })
    }
    const user= await User.findOne({email})
    if(user){
     return  res.status(400).json({
        success: false,
        message: "User Already Exist"
      })
    }
    const hashedpassword= await bcrypt.hash(password,10)
    const newUser= await User.create({
      firstname,
      lastname,
      email,
      password: hashedpassword,
    })
    const token=jwt.sign({id:newUser._id},process.env.SECRET_KEY,{expiresIn: '10m'})
    sendVerificationEmail(token,email)
    newUser.token=token
    await newUser.save()
    return res.status(201).json({
      success: true,
      message: "Account Registered Successfully",
      user: newUser,

    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}