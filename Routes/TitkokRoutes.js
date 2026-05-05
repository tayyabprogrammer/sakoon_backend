import express from 'express';
import fetch from 'node-fetch';

const router = express.Router();

router.post('/auth/tiktok/callback', async (req, res) => {
  const { code, codeVerifier } = req.body;
  
  try {
    // Exchange code for access token
    const tokenUrl = 'https://open-api.tiktok.com/oauth/access_token/';
    const params = new URLSearchParams({
      client_key: process.env.TIKTOK_CLIENT_KEY,
      client_secret: process.env.TIKTOK_CLIENT_SECRET,
      code: code,
      grant_type: 'authorization_code',
      code_verifier: codeVerifier
    });
    
    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params
    });
    
    const data = await response.json();
    
    if (data.data && data.data.access_token) {
      // Get user info
      const userInfo = await fetch(`https://open-api.tiktok.com/user/info/?access_token=${data.data.access_token}`);
      const userData = await userInfo.json();
      
      res.json({
        success: true,
        user: {
          username: userData.data.user.unique_id,
          openId: data.data.open_id
        }
      });
    } else {
      throw new Error('Failed to get access token');
    }
  } catch (error) {
    console.error('TikTok auth error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;