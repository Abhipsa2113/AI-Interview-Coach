import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 60000,
})

export const uploadResume = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/upload', formData)
}

export const analyzeResume = (resumeText) =>
  api.post('/analyze-resume', { resume_text: resumeText })

export const generateQuestions = (resumeText, numQuestions = 5, focusArea = 'general') =>
  api.post('/generate-questions', {
    resume_text: resumeText,
    num_questions: numQuestions,
    focus_area: focusArea,
  })

export const evaluateAnswer = (question, answer, resumeText) =>
  api.post('/evaluate-answer', {
    question,
    answer,
    resume_text: resumeText,
  })

export default api
