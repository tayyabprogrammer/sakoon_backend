import express from 'express'
import 'dotenv/config'
import connectDB from './Database/db.js'
import UserRoutes from './Routes/UserRoutes.js'
import MoodRoute from './Routes/MoodRoute.js'
import SelfCare from './Routes/SelfCareRoutes.js'
import therapyRouter from './Routes/therapyRoutes.js'
import socialMediaRoutes from './Routes/SocialMediaRoutes.js';
import dns from 'node:dns';
import cors from 'cors'

const app = express()
const PORT = process.env.PORT || 8000
dns.setServers(['8.8.8.8', '8.8.4.4']);
dns.setDefaultResultOrder('ipv4first');
app.use(cors({
  origin:"http://localhost:5173",
  credentials: true
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// --- ROUTES ---
app.use('/api/v1/user', UserRoutes)
app.use('/api/v1/mood', MoodRoute)
app.use('/api/v1/selfcare', SelfCare);
app.use('/api/v1/therapy', therapyRouter);
// app.use('/api/v1/social', socialMediaRoutes);
app.get('/', (req, res) => {
  res.send('hello world')
})

app.listen(PORT, () => {
  connectDB()
  console.log(`http://localhost:${PORT}`)
  console.log("MAIL USER:", process.env.MAIL_USER)
  console.log("MAIL PASS:", process.env.MAIL_PASS)
})
