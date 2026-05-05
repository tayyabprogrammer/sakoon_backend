import nodemailer from 'nodemailer';
import 'dotenv/config';
import { User } from '../models/UserModel.js';
import jwt from 'jsonwebtoken'
import { Session } from '../models/Sessionmodel.js';
import bcrypt from 'bcryptjs'
import { sendOTPMail } from './sendOTPMail.js';
import cloudinary from '../utils/cloudinary.js';


export const sendVerificationEmail = async (token, email) => {
  // Gmail transporter setup
  const transporter = nodemailer.createTransport({
    service: "gmail",        // Gmail use kar rahe ho
    auth: {
      user: process.env.MAIL_USER,  // full Gmail address
      pass: process.env.MAIL_PASS,  // Gmail App Password
    },
  });

  const verificationLink = `http://localhost:5173/verify/${token}`;

  try {
    const info = await transporter.sendMail({
      from: `"WallSheet Support" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Verify Your Email - WallSheet",
      text: `Welcome to Walls Designs! Please verify your email by clicking: ${verificationLink}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee;">
          <h2 style="color: #4f46e5;">Welcome to WallSheet!</h2>
          <p>Please click the button below to verify your email address and complete your registration.</p>
          <a href="${verificationLink}" 
            style="background-color: #fbbf24; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
            Verify Email Address
          </a>
          <p style="margin-top: 20px; font-size: 12px; color: #666;">If the button doesn't work, copy-paste this link: ${verificationLink}</p>
        </div>
      `,
    });

    console.log("Message sent: %s", info.messageId);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};
export const verifyEmail = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer")) {
     return   res.status(400).json({
        success: false,
        message: "Authorization token missing or invalid format",
      });
    }

    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded=jwt.verify(token,process.env.SECRET_KEY)
    } catch (error) {
      if(error.name === 'TokenExpiredError'){
         return res.status(400).json(
          {
            success: false,
            message: "The Registration token has expired"
          }
         )
      }
      return res.status(400).json({
        success: false,
        message: "Token verification failed"
      })
    }

    const user = await User.findById(decoded.id)

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }
    user.token=null
    user.isVerified=true 
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
export const reVerifyEmail = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Generate NEW token (valid 10 minutes)
    const token = jwt.sign(
      { id: user._id },
      process.env.SECRET_KEY,
      { expiresIn: "10m" }
    );
    await sendVerificationEmail(token,email);
    user.token = token;
    await user.save();

    // Send the new email
    

    return res.status(200).json({
      success: true,
      message: "A new verification email has been sent",
      token: user.token
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Check user existence
    const existinguser = await User.findOne({ email });
    if (!existinguser) {
      return res.status(400).json({
        success: false,
        message: "The User you are trying to Login Does not exist.",
      });
    }

    // Compare password
    const passwordMatch = await bcrypt.compare(password, existinguser.password);
    if (!passwordMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    if (!existinguser.isVerified) {
      return res.status(401).json({
        success: false,
        message: "Your email is not verified. Please verify first.",
      });
    }
    // Generate login token
    const accessToken = jwt.sign(
      { id: existinguser._id },
      process.env.SECRET_KEY,
      { expiresIn: "10d" }  // login token for 7 days
    );
    const refreshToken = jwt.sign(
      { id: existinguser._id },
      process.env.SECRET_KEY,
      { expiresIn: "30d" }  // login token for 7 days
    );
      existinguser.isLoggedin=true
      await existinguser.save()

    const existingSession=await Session.findOne({userId:existinguser._id})
    if(existingSession){
       await Session.deleteOne({userId:existinguser._id})
    }
    await Session.create({userId:existinguser._id})
    return res.status(200).json({
      success: true,
      message: `Login Successfull. Welcome ${existinguser.firstname}`,
      user: existinguser,
      accessToken,
      refreshToken
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const logout = async (req, res) => {
  try {
    const userId = req.id; // comes from authMiddleware
    await Session.deleteMany({userId:userId})
    await User.findByIdAndUpdate(userId,{isLoggedIn: false})
    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    const otp=Math.floor(100000+ Math.random()*900000).toString()
    const otpExpiry=new Date(Date.now()+10*60*1000)
    user.otp=otp
    user.otpExpiry=otpExpiry   
    await user.save();
    await sendOTPMail(otp, email);

    return res.status(200).json({
      success: true,
      message: "OTP sent to your email Successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const verifyOtp = async (req, res) => {
  try {
    const {  otp } = req.body;
    const email=req.params.email 

    // 1. Check fields
    if (!otp) {
      return res.status(400).json({
        success: false,
        message: "OTP required"
      });
    }

    // 2. Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // 3. Check if OTP exists
    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({
        success: false,
        message: "No OTP found, please request again"
      });
    }
    // 5. Check expiry
    if (user.otpExpiry < new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP expired, please request new OTP"
      });
    }
  if (otp !=user.otp){
    return res.status(400).json({
      success: false,
      message: "otp is invalid"
    })
  }
    // 6. OTP verified → remove OTP
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully"
    });
    
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
export const changePassword = async (req, res) => {
  console.log("REQ BODY:", req.body);
console.log("REQ PARAMS:", req.params);

  try {
    const {newPassword,confirmPassword} = req.body;
    const {email}= req.params
    const user = await User.findOne({email});
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (!newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Password donot Match"
      });
    }
    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Save new password
    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
export const allUser= async(_,res)=>{
  try {
    const users = await User.find()
    return res.status(200).json({
      success: true,
      users
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:error.message
    })
  }
}
export const  getUserById= async(req,res)=>{
  try {
    const  {userId} = req.params
    const user= await User.findById(userId).select('-password -otp -otpExpiry -token')
    if(!user){
      return res.status(404).json({
        success: false,
        message: 'user not found'
      })
    }
    res.status(200).json({
      success: true,
      user
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}
export const updateUser = async (req, res) => {
  try {
    const userIdToUpdate = req.params.id;
    const loggedInUser = req.user;
    const { firstname, lastname, address, city, ZipCode, PhoneNo } = req.body;

    let user = await User.findById(userIdToUpdate);
    if (!user) {
      return res.status(404).json({ success: false, message: "User Not found" });
    }

    // --- STEP 2: IMAGE HANDLING START ---
    if (req.file) {
      // SIRF TAB DELETE KAREIN JAB ID EXIST KARTI HO (Yehi fix hai)
      if (user.profilepicpublicid && user.profilepicpublicid.trim() !== "") {
        try {
          await cloudinary.uploader.destroy(user.profilepicpublicid);
        } catch (err) {
          console.log("Old image delete failed, moving on...");
        }
      }

      // Nayi image upload logic
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "profiles" },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        stream.end(req.file.buffer);
      });

      user.profilepic = uploadResult.secure_url;
      user.profilepicpublicid = uploadResult.public_id;
    }
    // --- STEP 2: IMAGE HANDLING END ---

    user.firstname = firstname || user.firstname;
    user.lastname = lastname || user.lastname;
    user.address = address || user.address;
    user.city = city || user.city;
    user.ZipCode = ZipCode || user.ZipCode;
    user.PhoneNo = PhoneNo || user.PhoneNo;

    const updatedUser = await user.save();
    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser
    });

  } catch (error) {
    console.error("FULL ERROR LOG:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error"
    });
  }
};