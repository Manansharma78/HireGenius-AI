"use client";

import { useEffect, useState } from "react";
import { getStudentProfile,logoutStudent } from "@/lib/auth";
import {useRouter} from "next/navigation";

export default function StudentDashboard() {
  const router = useRouter();
  const [student, setStudent] = useState<any>(null);

  useEffect(() => {
    fetchStudent();
  }, []);

  const fetchStudent = async () => {
    try {
      const response = await getStudentProfile();
      setStudent(response.data.student);
    } catch (error) {
      console.log(error);
    }
  };
  const handleLogout = async () => {
    await logoutStudent();
    router.push("/login");
  };
  

  if (!student) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-10">
      <div className="mx-auto max-w-5xl rounded-3xl bg-white p-10 shadow-xl">
        <h1 className="text-4xl font-bold text-blue-600">
          👋 Welcome, {student.fullName}
        </h1>

        <div className="mt-8 space-y-4 text-lg">
          <p>
            <strong>Email:</strong> {student.email}
          </p>

          <p>
            <strong>College:</strong> {student.college}
          </p>

          <p>
            <strong>Degree:</strong> {student.degree}
          </p>

          <p>
            <strong>Branch:</strong> {student.branch}
          </p>

          <p>
            <strong>Graduation Year:</strong> {student.graduationYear}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="mt-8 rounded-xl bg-red-500 px-6 py-3 text-white hover:bg-red-600"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
