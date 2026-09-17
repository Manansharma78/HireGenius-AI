import api from "./api";

export const getResume = () => api.get("/resume");

export const saveResume = (data: any) => api.put("/resume", data);

export const analyzeResume = () =>
  api.get("/ai/resume/analyze", {
    timeout: 30000,
  });

export const analyzeATS = (resume: any, jobDescription: string) =>
  api.post("/ats/analyze", {
    resume,
    jobDescription,
  });

export const getLatestATS = () => api.get("/ats/latest");
