import axios from 'axios';

export const getYoutubeAnalysis = async (req, res) => {
    try {
        // FastAPI se data lo
        const response = await axios.get('http://localhost:8001/analyze');
        
        if (response.data.success) {
            return res.status(200).json({
                success: true,
                data: response.data.data
            });
        } else {
            return res.status(500).json({
                success: false,
                message: 'Analysis failed'
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};