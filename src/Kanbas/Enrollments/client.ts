import axios from "axios";
const axiosWithCredentials = axios.create({ withCredentials: true });

const REMOTE_SERVER = process.env.REACT_APP_REMOTE_SERVER;
const ENROLLMENTS_API = `${REMOTE_SERVER}/api/enrollments`;

export const enrollInCourse = async (userId: string, courseId: string) => {
  const response = await axiosWithCredentials.post(`${ENROLLMENTS_API}/${userId}/${courseId}`);
  return response.data;
};

export const unenrollFromCourse = async (userId: string, courseId: string) => {
  const response = await axiosWithCredentials.delete(`${ENROLLMENTS_API}/${userId}/${courseId}`);
  return response.data;
};

export const getUserEnrollments = async (userId: string) => {
  const response = await axiosWithCredentials.get(`${ENROLLMENTS_API}/user/${userId}`);
  return response.data;
};

export const getUserCourses = async (userId: string) => {
  const response = await axiosWithCredentials.get(`${ENROLLMENTS_API}/user/${userId}/courses`);
  return response.data;
};
