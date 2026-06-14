import { create } from 'zustand';
import type {
  AppData,
  Job,
  JobStatus,
  JobStatusHistory,
  Resume,
  Interview,
  InterviewQuestion,
  Task,
  FavoriteJob,
  ResumeMatch,
} from '@/types';
import { loadData, saveData } from '@/services/storage';
import {
  generateMockJobs,
  generateMockInterviews,
  generateMockTasks,
  generateMockFavorites,
  generateMockResumes,
  generateResumeMatch,
} from '@/services/mockData';
import { generateId, getTodayStr } from '@/utils';

interface AppState extends AppData {
  initialized: boolean;
  initData: () => void;
  addJob: (job: Omit<Job, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateJob: (id: string, updates: Partial<Job>) => void;
  updateJobStatus: (id: string, status: JobStatus) => void;
  deleteJob: (id: string) => void;
  addResume: (resume: Omit<Resume, 'id' | 'uploadedAt' | 'isParsed' | 'matchHistory'>) => void;
  updateResume: (id: string, updates: Partial<Resume>) => void;
  deleteResume: (id: string) => void;
  addInterview: (interview: Omit<Interview, 'id' | 'createdAt' | 'questions'> & { questions: Omit<InterviewQuestion, 'id' | 'interviewId'>[] }) => void;
  updateInterview: (id: string, updates: Partial<Interview>) => void;
  deleteInterview: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'reminderLevel' | 'isCompleted'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  toggleTaskComplete: (id: string) => void;
  deleteTask: (id: string) => void;
  addFavoriteJob: (job: Omit<FavoriteJob, 'id' | 'favoritedAt'>) => void;
  deleteFavoriteJob: (id: string) => void;
  addResumeMatch: (resumeId: string, job: Job) => void;
  getJobById: (id: string) => Job | undefined;
  getInterviewById: (id: string) => Interview | undefined;
  getResumeById: (id: string) => Resume | undefined;
  getStatusHistoriesByJobId: (jobId: string) => JobStatusHistory[];
  getTodayTasks: () => Task[];
  getStatistics: () => {
    totalJobs: number;
    totalInterviews: number;
    totalOffers: number;
    successRate: number;
    interviewRate: number;
    pendingTasks: number;
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  version: 1,
  jobs: [],
  jobStatusHistories: [],
  resumes: [],
  interviews: [],
  questions: [],
  tasks: [],
  favoriteJobs: [],
  initialized: false,

  initData: () => {
    const stored = loadData();
    
    if (stored.jobs.length === 0 && stored.resumes.length === 0) {
      const { jobs, histories } = generateMockJobs();
      const interviews = generateMockInterviews();
      const tasks = generateMockTasks();
      const favoriteJobs = generateMockFavorites();
      const resumes = generateMockResumes();

      const initialData: AppData = {
        version: 1,
        jobs,
        jobStatusHistories: histories,
        resumes,
        interviews,
        questions: interviews.flatMap(i => i.questions),
        tasks,
        favoriteJobs,
      };

      saveData(initialData);
      set({ ...initialData, initialized: true });
    } else {
      set({ ...stored, initialized: true });
    }
  },

  addJob: (jobData) => {
    const newJob: Job = {
      ...jobData,
      id: generateId(),
      createdAt: getTodayStr(),
      updatedAt: getTodayStr(),
    };

    const newHistory: JobStatusHistory = {
      id: generateId(),
      jobId: newJob.id,
      status: newJob.status,
      startedAt: getTodayStr(),
    };

    set(state => {
      const newJobs = [...state.jobs, newJob];
      const newHistories = [...state.jobStatusHistories, newHistory];
      const newState = { ...state, jobs: newJobs, jobStatusHistories: newHistories };
      saveData(newState);
      return newState;
    });
  },

  updateJob: (id, updates) => {
    set(state => {
      const newJobs = state.jobs.map(job =>
        job.id === id ? { ...job, ...updates, updatedAt: getTodayStr() } : job
      );
      const newState = { ...state, jobs: newJobs };
      saveData(newState);
      return newState;
    });
  },

  updateJobStatus: (id, status) => {
    set(state => {
      const job = state.jobs.find(j => j.id === id);
      if (!job || job.status === status) return state;

      const today = getTodayStr();
      
      const updatedHistories = state.jobStatusHistories.map(h => {
        if (h.jobId === id && h.status === job.status && !h.endedAt) {
          return { ...h, endedAt: today, durationDays: Math.ceil((new Date(today).getTime() - new Date(h.startedAt).getTime()) / (1000 * 60 * 60 * 24)) };
        }
        return h;
      });

      const newHistory: JobStatusHistory = {
        id: generateId(),
        jobId: id,
        status,
        startedAt: today,
      };

      const newJobs = state.jobs.map(j =>
        j.id === id ? { ...j, status, updatedAt: today } : j
      );

      const newState = {
        ...state,
        jobs: newJobs,
        jobStatusHistories: [...updatedHistories, newHistory],
      };
      saveData(newState);
      return newState;
    });
  },

  deleteJob: (id) => {
    set(state => {
      const newState = {
        ...state,
        jobs: state.jobs.filter(j => j.id !== id),
        jobStatusHistories: state.jobStatusHistories.filter(h => h.jobId !== id),
        interviews: state.interviews.filter(i => i.jobId !== id),
        questions: state.questions.filter(q => {
          const interview = state.interviews.find(i => i.id === q.interviewId);
          return interview?.jobId !== id;
        }),
      };
      saveData(newState);
      return newState;
    });
  },

  addResume: (resumeData) => {
    const newResume: Resume = {
      ...resumeData,
      id: generateId(),
      uploadedAt: getTodayStr(),
      isParsed: false,
      matchHistory: [],
    };

    set(state => {
      const newResumes = [...state.resumes, newResume];
      const newState = { ...state, resumes: newResumes };
      saveData(newState);
      return newState;
    });
  },

  updateResume: (id, updates) => {
    set(state => {
      const newResumes = state.resumes.map(r =>
        r.id === id ? { ...r, ...updates } : r
      );
      const newState = { ...state, resumes: newResumes };
      saveData(newState);
      return newState;
    });
  },

  deleteResume: (id) => {
    set(state => {
      const newState = {
        ...state,
        resumes: state.resumes.filter(r => r.id !== id),
      };
      saveData(newState);
      return newState;
    });
  },

  addInterview: (interviewData) => {
    const interviewId = generateId();
    const newQuestions: InterviewQuestion[] = interviewData.questions.map(q => ({
      ...q,
      id: generateId(),
      interviewId,
    }));

    const newInterview: Interview = {
      ...interviewData,
      id: interviewId,
      createdAt: getTodayStr(),
      questions: newQuestions,
    };

    const questionsToAdd = newQuestions;
    set(state => {
      const newInterviews = [...state.interviews, newInterview];
      const updatedQuestions = [...state.questions, ...questionsToAdd];
      const newState = { ...state, interviews: newInterviews, questions: updatedQuestions };
      saveData(newState);
      return newState;
    });
  },

  updateInterview: (id, updates) => {
    set(state => {
      const newInterviews = state.interviews.map(i =>
        i.id === id ? { ...i, ...updates } : i
      );
      const newState = { ...state, interviews: newInterviews };
      saveData(newState);
      return newState;
    });
  },

  deleteInterview: (id) => {
    set(state => {
      const newState = {
        ...state,
        interviews: state.interviews.filter(i => i.id !== id),
        questions: state.questions.filter(q => q.interviewId !== id),
      };
      saveData(newState);
      return newState;
    });
  },

  addTask: (taskData) => {
    const newTask: Task = {
      ...taskData,
      id: generateId(),
      createdAt: getTodayStr(),
      reminderLevel: 0,
      isCompleted: false,
    };

    set(state => {
      const newTasks = [...state.tasks, newTask];
      const newState = { ...state, tasks: newTasks };
      saveData(newState);
      return newState;
    });
  },

  updateTask: (id, updates) => {
    set(state => {
      const newTasks = state.tasks.map(t =>
        t.id === id ? { ...t, ...updates } : t
      );
      const newState = { ...state, tasks: newTasks };
      saveData(newState);
      return newState;
    });
  },

  toggleTaskComplete: (id) => {
    set(state => {
      const newTasks = state.tasks.map(t => {
        if (t.id === id) {
          return {
            ...t,
            isCompleted: !t.isCompleted,
            completedAt: !t.isCompleted ? getTodayStr() : undefined,
          };
        }
        return t;
      });
      const newState = { ...state, tasks: newTasks };
      saveData(newState);
      return newState;
    });
  },

  deleteTask: (id) => {
    set(state => {
      const newState = {
        ...state,
        tasks: state.tasks.filter(t => t.id !== id),
      };
      saveData(newState);
      return newState;
    });
  },

  addFavoriteJob: (jobData) => {
    const newFav: FavoriteJob = {
      ...jobData,
      id: generateId(),
      favoritedAt: getTodayStr(),
    };

    set(state => {
      const newFavorites = [...state.favoriteJobs, newFav];
      const newState = { ...state, favoriteJobs: newFavorites };
      saveData(newState);
      return newState;
    });
  },

  deleteFavoriteJob: (id) => {
    set(state => {
      const newState = {
        ...state,
        favoriteJobs: state.favoriteJobs.filter(f => f.id !== id),
      };
      saveData(newState);
      return newState;
    });
  },

  addResumeMatch: (resumeId, job) => {
    const match = generateResumeMatch(resumeId, job);
    
    set(state => {
      const newResumes = state.resumes.map(r => {
        if (r.id === resumeId) {
          const history = r.matchHistory || [];
          return { ...r, matchHistory: [...history, match] };
        }
        return r;
      });
      const newState = { ...state, resumes: newResumes };
      saveData(newState);
      return newState;
    });
  },

  getJobById: (id) => {
    return get().jobs.find(j => j.id === id);
  },

  getInterviewById: (id) => {
    return get().interviews.find(i => i.id === id);
  },

  getResumeById: (id) => {
    return get().resumes.find(r => r.id === id);
  },

  getStatusHistoriesByJobId: (jobId) => {
    return get().jobStatusHistories
      .filter(h => h.jobId === jobId)
      .sort((a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime());
  },

  getTodayTasks: () => {
    const today = getTodayStr();
    return get().tasks.filter(t => t.targetDate === today && !t.isCompleted);
  },

  getStatistics: () => {
    const state = get();
    const totalJobs = state.jobs.length;
    const totalInterviews = state.interviews.length;
    const totalOffers = state.jobs.filter(j => j.status === 'offer').length;
    const appliedJobs = state.jobs.filter(j => j.status !== 'pending' && j.status !== 'archived').length;
    const successRate = appliedJobs > 0 ? Math.round((totalOffers / appliedJobs) * 100) : 0;
    const interviewRate = appliedJobs > 0 ? Math.round((state.jobs.filter(j => j.status === 'interview' || j.status === 'offer').length / appliedJobs) * 100) : 0;
    const pendingTasks = state.tasks.filter(t => !t.isCompleted).length;

    return {
      totalJobs,
      totalInterviews,
      totalOffers,
      successRate,
      interviewRate,
      pendingTasks,
    };
  },
}));
