import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Dashboard } from "@/pages/Dashboard";
import { Jobs } from "@/pages/Jobs";
import { JobDetail } from "@/pages/JobDetail";
import { Resumes } from "@/pages/Resumes";
import { ResumeDetail } from "@/pages/ResumeDetail";
import { Interviews } from "@/pages/Interviews";
import { InterviewDetail } from "@/pages/InterviewDetail";
import { Tasks } from "@/pages/Tasks";
import { Favorites } from "@/pages/Favorites";
import { Reports } from "@/pages/Reports";
import { useAppStore } from "@/store/useAppStore";

function AppRoutes() {
  const initData = useAppStore((state) => state.initData);
  const initialized = useAppStore((state) => state.initialized);

  useEffect(() => {
    if (!initialized) {
      initData();
    }
  }, [initialized, initData]);

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/resumes" element={<Resumes />} />
        <Route path="/resumes/:id" element={<ResumeDetail />} />
        <Route path="/interviews" element={<Interviews />} />
        <Route path="/interviews/:id" element={<InterviewDetail />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/reports" element={<Reports />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}
