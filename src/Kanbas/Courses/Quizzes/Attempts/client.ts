import axios from "axios";
const axiosWithCredentials = axios.create({ withCredentials: true });

const REMOTE_SERVER = process.env.REACT_APP_REMOTE_SERVER;
const QUIZZES_API = `${REMOTE_SERVER}/api/quizzes`;
const ATTEMPTS_API = `${REMOTE_SERVER}/api/attempts`;

export const startAttempt = async (quizId: string) => {
  const response = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`);
  return response.data;
};

export const saveAttemptProgress = async (attemptId: string, answers: any[]) => {
  const response = await axiosWithCredentials.put(`${ATTEMPTS_API}/${attemptId}`, {
    answers,
  });
  return response.data;
};

export const submitAttempt = async (attemptId: string, answers: any[]) => {
  const response = await axiosWithCredentials.post(`${ATTEMPTS_API}/${attemptId}/submit`, {
    answers,
  });
  return response.data;
};

export const getUserAttempts = async (quizId: string) => {
  const response = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}/attempts`);
  return response.data;
};

export const getCourseAttempts = async (courseId: string) => {
  const response = await axiosWithCredentials.get(`${REMOTE_SERVER}/api/courses/${courseId}/quiz-attempts`);
  return response.data;
};

export const getAttemptById = async (attemptId: string) => {
  const response = await axiosWithCredentials.get(`${ATTEMPTS_API}/${attemptId}`);
  return response.data;
};
