export type JobStatus = 'pending' | 'applied' | 'written_test' | 'interview' | 'offer' | 'rejected' | 'archived';

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  pending: '待投递',
  applied: '已投递',
  written_test: '笔试',
  interview: '面试',
  offer: '录用',
  rejected: '拒绝',
  archived: '已归档',
};

export interface Job {
  id: string;
  companyName: string;
  position: string;
  industry: string;
  salaryMin: number;
  salaryMax: number;
  location: string;
  jobDescription: string;
  requirements: string[];
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  resumeId?: string;
  notes?: string;
  applicationDate?: string;
}

export interface JobStatusHistory {
  id: string;
  jobId: string;
  status: JobStatus;
  startedAt: string;
  endedAt?: string;
  durationDays?: number;
}

export interface Resume {
  id: string;
  name: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  parsedData?: ResumeParsedData;
  isParsed: boolean;
  matchHistory?: ResumeMatch[];
}

export interface Education {
  school: string;
  degree: string;
  major: string;
  startDate: string;
  endDate: string;
}

export interface WorkExperience {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface ResumeParsedData {
  name?: string;
  phone?: string;
  email?: string;
  education?: Education[];
  workExperience?: WorkExperience[];
  skills?: string[];
  summary?: string;
  yearsOfExperience?: number;
}

export interface ResumeMatch {
  id: string;
  resumeId: string;
  jobId: string;
  jobName: string;
  companyName: string;
  matchScore: number;
  skillMatch: number;
  experienceMatch: number;
  educationMatch: number;
  suggestions: string[];
  matchedAt: string;
}

export type InterviewType = 'phone' | 'video' | 'onsite';
export type QuestionCategory = 'technical' | 'behavioral' | 'comprehensive';

export const INTERVIEW_TYPE_LABELS: Record<InterviewType, string> = {
  phone: '电话面试',
  video: '视频面试',
  onsite: '现场面试',
};

export const QUESTION_CATEGORY_LABELS: Record<QuestionCategory, string> = {
  technical: '技术问题',
  behavioral: '行为问题',
  comprehensive: '综合素质',
};

export interface Interview {
  id: string;
  jobId: string;
  companyName: string;
  position: string;
  round: number;
  interviewType: InterviewType;
  interviewer?: string;
  date: string;
  duration: number;
  overallRating: number;
  feedback?: string;
  questions: InterviewQuestion[];
  createdAt: string;
  strengths?: string[];
  weaknesses?: string[];
}

export interface InterviewQuestion {
  id: string;
  question: string;
  answer?: string;
  category: QuestionCategory;
  rating: number;
  tags?: string[];
  interviewId: string;
}

export type TaskType = 'application' | 'learning';
export type TaskPriority = 'low' | 'medium' | 'high';
export type ReminderLevel = 0 | 1 | 2 | 3;

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  application: '投递任务',
  learning: '学习任务',
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: '低',
  medium: '中',
  high: '高',
};

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  description?: string;
  targetDate: string;
  isCompleted: boolean;
  completedAt?: string;
  priority: TaskPriority;
  reminderLevel: ReminderLevel;
  createdAt: string;
  applicationCount?: number;
  skillName?: string;
}

export interface FavoriteJob {
  id: string;
  companyName: string;
  position: string;
  industry: string;
  salaryMin: number;
  salaryMax: number;
  location: string;
  jobUrl?: string;
  salaryAnalysis?: SalaryAnalysis;
  favoritedAt: string;
  tags?: string[];
  requirements?: string[];
}

export interface SalaryAnalysis {
  marketAvg: number;
  marketMin: number;
  marketMax: number;
  competitivenessScore: number;
  suggestion: string;
  factors: { name: string; impact: number; description: string }[];
}

export interface MonthlyReport {
  month: string;
  totalApplications: number;
  totalInterviews: number;
  totalOffers: number;
  totalRejections: number;
  interviewRate: number;
  successRate: number;
  industryDistribution: { industry: string; count: number }[];
  statusDistribution: { status: JobStatus; count: number }[];
  dailyApplications: { date: string; count: number }[];
  averageStageDuration: { status: JobStatus; avgDays: number }[];
  topPerformingIndustries: { industry: string; interviewRate: number }[];
}

export interface AppData {
  version: number;
  jobs: Job[];
  jobStatusHistories: JobStatusHistory[];
  resumes: Resume[];
  interviews: Interview[];
  questions: InterviewQuestion[];
  tasks: Task[];
  favoriteJobs: FavoriteJob[];
}

export type TabType = 'dashboard' | 'jobs' | 'resumes' | 'interviews' | 'tasks' | 'favorites' | 'reports';

export const TAB_LABELS: Record<TabType, string> = {
  dashboard: '仪表盘',
  jobs: '职位管理',
  resumes: '简历管理',
  interviews: '面试复盘',
  tasks: '任务中心',
  favorites: '职位收藏',
  reports: '数据报告',
};
