import api from "./api";

export const registerStudent = (data: any) =>
  api.post("/auth/register/student", data);

export const loginStudent = (data: any) =>
  api.post("/auth/login/student", data);
