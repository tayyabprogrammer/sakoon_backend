import axios from 'axios';

const PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:3000';  // ✅ 3000, not 8000

const pythonApi = axios.create({
  baseURL: PYTHON_API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const startPythonSession = async (userId) => {
  try {
    const response = await pythonApi.post('/session/start', {}, {
      params: { user_id: userId }
    });
    return response.data;
  } catch (error) {
    console.error('Python API start session error:', error.message);
    throw new Error('Failed to start therapy session');
  }
};

export const sendMessageToPython = async (userId, message, sessionId) => {
  try {
    const response = await pythonApi.post('/session/send', {
      user_id: userId,
      message: message,
      session_id: sessionId
    });
    return response.data;
  } catch (error) {
    console.error('Python API send message error:', error.message);
    throw new Error('Failed to get therapy response');
  }
};

export const closePythonSession = async (sessionId) => {
  try {
    const response = await pythonApi.post('/session/close', {
      session_id: sessionId
    });
    return response.data;
  } catch (error) {
    console.error('Python API close session error:', error.message);
    throw new Error('Failed to close session');
  }
};

export const getPythonTechniques = async () => {
  try {
    const response = await pythonApi.get('/techniques');
    return response.data;
  } catch (error) {
    console.error('Python API get techniques error:', error.message);
    return { techniques: {} };
  }
};

export default pythonApi;