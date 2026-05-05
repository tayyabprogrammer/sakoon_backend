import express from "express";
import { register } from "../controllers/userControllers.js";
import { allUser, changePassword, forgotPassword, getUserById, login, logout, reVerifyEmail, updateUser, verifyEmail, verifyOtp } from "../EmailVerify/EmailVerify.js";
import { isAuthenticated,isAdmin } from "../middleware/isAuthenticated.js";
import { singleUpload } from "../middleware/multer.js";

const router=express.Router()

router.post('/register',register)
router.post("/verify", verifyEmail);
router.post("/reverify", reVerifyEmail);
router.post("/login", login);
router.post("/logout", isAuthenticated,logout);
router.post("/forgotpassword", forgotPassword);
router.post("/verify-otp/:email", verifyOtp);
router.post("/change-password/:email", changePassword);
router.get('/all-user',isAuthenticated,isAdmin ,allUser)
router.post("/get-user/:email", getUserById);
router.put("/update/:id", isAuthenticated, singleUpload, updateUser);



export default router;