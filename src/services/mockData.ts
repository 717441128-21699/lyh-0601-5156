import type {
  Job,
  Interview,
  Task,
  FavoriteJob,
  Resume,
  JobStatusHistory,
  ResumeMatch,
  SalaryAnalysis,
} from '@/types';
import { generateId, getDaysAgo, getTodayStr } from '@/utils';

const industries = ['互联网', '金融', '教育', '医疗', '电商', '游戏', '人工智能', '企业服务'];
const locations = ['北京', '上海', '广州', '深圳', '杭州', '成都', '南京', '武汉'];

const companyNames = [
  '字节跳动', '阿里巴巴', '腾讯科技', '百度公司', '美团点评',
  '京东集团', '网易公司', '小米科技', '华为技术', '滴滴出行',
  '蚂蚁集团', '快手科技', '哔哩哔哩', '拼多多', '携程集团',
];

const positionNames = [
  '前端开发工程师', '后端开发工程师', '全栈开发工程师', '产品经理',
  'UI设计师', '数据分析师', '测试工程师', '运维工程师',
  'Java开发工程师', 'Python开发工程师', '算法工程师', '架构师',
];

const jobRequirements = [
  '3年以上相关工作经验',
  '熟练掌握React/Vue框架',
  '熟悉TypeScript开发',
  '了解Node.js后端开发',
  '良好的沟通能力和团队协作精神',
  '有大型项目经验优先',
  '本科及以上学历',
  '熟悉常用设计模式',
  '具备性能优化经验',
  '有良好的代码规范意识',
];

function pickRandom<T>(arr: T[], count: number = 1): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomSalary(): { min: number; max: number } {
  const base = randomInt(15, 50);
  return { min: base, max: base + randomInt(5, 15) };
}

export function generateMockJobs(): { jobs: Job[]; histories: JobStatusHistory[] } {
  const jobs: Job[] = [];
  const histories: JobStatusHistory[] = [];
  const statuses: Job['status'][] = ['pending', 'applied', 'written_test', 'interview', 'offer', 'rejected'];

  for (let i = 0; i < 15; i++) {
    const status = statuses[randomInt(0, statuses.length - 1)];
    const daysAgo = randomInt(1, 60);
    const createdAt = getDaysAgo(daysAgo);
    const salary = randomSalary();

    const job: Job = {
      id: generateId(),
      companyName: companyNames[randomInt(0, companyNames.length - 1)],
      position: positionNames[randomInt(0, positionNames.length - 1)],
      industry: industries[randomInt(0, industries.length - 1)],
      salaryMin: salary.min,
      salaryMax: salary.max,
      location: locations[randomInt(0, locations.length - 1)],
      jobDescription: `负责公司核心产品的开发工作，参与技术方案设计和评审。与产品、设计团队紧密合作，确保项目高质量交付。持续优化产品性能，提升用户体验。`,
      requirements: pickRandom(jobRequirements, randomInt(3, 6)),
      status,
      createdAt,
      updatedAt: getDaysAgo(randomInt(0, daysAgo)),
      notes: i % 3 === 0 ? 'HR反馈很好，期待下一轮' : undefined,
      applicationDate: status !== 'pending' ? getDaysAgo(randomInt(1, daysAgo)) : undefined,
    };

    jobs.push(job);

    const statusOrder: Job['status'][] = ['pending', 'applied', 'written_test', 'interview', 'offer', 'rejected'];
    const currentIndex = statusOrder.indexOf(status);
    
    let currentDate = new Date(createdAt);
    for (let j = 0; j <= currentIndex; j++) {
      const s = statusOrder[j];
      const isLast = j === currentIndex;
      const duration = isLast ? 0 : randomInt(2, 14);
      
      const history: JobStatusHistory = {
        id: generateId(),
        jobId: job.id,
        status: s,
        startedAt: currentDate.toISOString().split('T')[0],
        endedAt: isLast ? undefined : new Date(currentDate.getTime() + duration * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        durationDays: isLast ? undefined : duration,
      };
      
      histories.push(history);
      
      if (!isLast) {
        currentDate = new Date(currentDate.getTime() + duration * 24 * 60 * 60 * 1000);
      }
    }
  }

  return { jobs, histories };
}

export function generateMockInterviews(): Interview[] {
  const interviews: Interview[] = [];
  const questionsTemplates = [
    { q: '介绍一下你自己', cat: 'behavioral' as const },
    { q: '为什么离开上一家公司', cat: 'behavioral' as const },
    { q: '你的职业规划是什么', cat: 'behavioral' as const },
    { q: '说一下你最有成就感的项目', cat: 'behavioral' as const },
    { q: 'React Hooks的原理是什么', cat: 'technical' as const },
    { q: '如何优化前端性能', cat: 'technical' as const },
    { q: '说一下浏览器的事件循环机制', cat: 'technical' as const },
    { q: '如何实现一个Promise', cat: 'technical' as const },
    { q: '你如何处理工作中的冲突', cat: 'comprehensive' as const },
    { q: '你最大的优缺点是什么', cat: 'comprehensive' as const },
  ];

  for (let i = 0; i < 8; i++) {
    const daysAgo = randomInt(1, 30);
    const numQuestions = randomInt(3, 6);
    const selectedQuestions = pickRandom(questionsTemplates, numQuestions);

    const questions = selectedQuestions.map(q => ({
      id: generateId(),
      question: q.q,
      answer: '这是一个很好的问题，我的回答是...',
      category: q.cat,
      rating: randomInt(2, 5),
      tags: ['技术面试', '经验分享'],
      interviewId: '',
    }));

    const interview: Interview = {
      id: generateId(),
      jobId: generateId(),
      companyName: companyNames[randomInt(0, companyNames.length - 1)],
      position: positionNames[randomInt(0, positionNames.length - 1)],
      round: randomInt(1, 4),
      interviewType: ['phone', 'video', 'onsite'][randomInt(0, 2)] as Interview['interviewType'],
      interviewer: i % 2 === 0 ? '张经理' : undefined,
      date: getDaysAgo(daysAgo),
      duration: randomInt(30, 90),
      overallRating: randomInt(2, 5),
      feedback: '整体表现不错，技术基础扎实，沟通能力良好。',
      questions: questions.map(q => ({ ...q, interviewId: '' })),
      createdAt: getDaysAgo(daysAgo),
      strengths: ['技术能力强', '沟通清晰', '项目经验丰富'],
      weaknesses: ['深度不够', '系统设计能力待提升'],
    };

    interview.questions = questions.map(q => ({ ...q, interviewId: interview.id }));
    interviews.push(interview);
  }

  return interviews;
}

export function generateMockTasks(): Task[] {
  const tasks: Task[] = [];
  const taskTitles = [
    '投递简历5份',
    '学习React高级特性',
    '刷算法题3道',
    '准备面试自我介绍',
    '复习TypeScript',
    '研究微前端架构',
    '更新简历项目经验',
    '练习英语口语',
  ];

  for (let i = 0; i < 10; i++) {
    const isCompleted = i > 6;
    const daysOffset = randomInt(-3, 3);
    const isPast = daysOffset < 0 && !isCompleted;

    const task: Task = {
      id: generateId(),
      title: taskTitles[i % taskTitles.length],
      type: i % 3 === 0 ? 'application' : 'learning',
      description: '每天坚持完成任务，持续进步！',
      targetDate: getDaysAgo(-daysOffset),
      isCompleted,
      completedAt: isCompleted ? getTodayStr() : undefined,
      priority: ['low', 'medium', 'high'][randomInt(0, 2)] as Task['priority'],
      reminderLevel: isPast ? (Math.min(Math.abs(daysOffset), 3) as 0 | 1 | 2 | 3) : 0,
      createdAt: getDaysAgo(randomInt(1, 10)),
      applicationCount: i % 3 === 0 ? 5 : undefined,
      skillName: i % 3 !== 0 ? 'React' : undefined,
    };

    tasks.push(task);
  }

  return tasks;
}

function generateSalaryAnalysis(industry: string, salaryMin: number, salaryMax: number): SalaryAnalysis {
  const baseSalary = 30;
  const industryBonus: Record<string, number> = {
    '人工智能': 15,
    '互联网': 10,
    '金融': 8,
    '游戏': 12,
    '电商': 5,
    '教育': 2,
    '医疗': 3,
    '企业服务': 4,
  };

  const avgMarket = baseSalary + (industryBonus[industry] || 5);
  const avgSalary = (salaryMin + salaryMax) / 2;
  const competitiveness = Math.round(Math.min(100, Math.max(20, (avgSalary / avgMarket) * 60 + 20)));

  let suggestion = '';
  if (competitiveness >= 80) {
    suggestion = '薪资具有较强竞争力，可以适当提高期望';
  } else if (competitiveness >= 60) {
    suggestion = '薪资处于市场中等水平，可根据自身情况调整';
  } else {
    suggestion = '薪资低于市场平均水平，建议考虑其他机会或争取更高薪资';
  }

  return {
    marketAvg: avgMarket,
    marketMin: avgMarket - 10,
    marketMax: avgMarket + 15,
    competitivenessScore: competitiveness,
    suggestion,
    factors: [
      { name: '行业因素', impact: industryBonus[industry] || 5, description: `该行业平均薪资水平${industryBonus[industry] || 5 > 8 ? '较高' : '一般'}` },
      { name: '城市因素', impact: randomInt(3, 8), description: '一线城市薪资普遍偏高' },
      { name: '经验要求', impact: randomInt(2, 6), description: '工作经验要求越高，薪资越高' },
      { name: '技能需求', impact: randomInt(1, 5), description: '热门技术栈薪资溢价明显' },
    ],
  };
}

export function generateMockFavorites(): FavoriteJob[] {
  const favorites: FavoriteJob[] = [];

  for (let i = 0; i < 12; i++) {
    const salary = randomSalary();
    const industry = industries[randomInt(0, industries.length - 1)];

    const fav: FavoriteJob = {
      id: generateId(),
      companyName: companyNames[randomInt(0, companyNames.length - 1)],
      position: positionNames[randomInt(0, positionNames.length - 1)],
      industry,
      salaryMin: salary.min,
      salaryMax: salary.max,
      location: locations[randomInt(0, locations.length - 1)],
      jobUrl: 'https://example.com/job/' + generateId(),
      salaryAnalysis: generateSalaryAnalysis(industry, salary.min, salary.max),
      favoritedAt: getDaysAgo(randomInt(1, 45)),
      tags: pickRandom(['大厂', '高薪', '远程', '双休', '福利好', '技术栈新'], randomInt(1, 3)),
      requirements: pickRandom(jobRequirements, randomInt(3, 5)),
    };

    favorites.push(fav);
  }

  return favorites;
}

export function generateMockResumes(): Resume[] {
  const resumes: Resume[] = [
    {
      id: generateId(),
      name: '前端开发-通用版',
      fileName: '张三_前端开发工程师.pdf',
      fileType: 'application/pdf',
      fileSize: 245 * 1024,
      uploadedAt: getDaysAgo(15),
      isParsed: true,
      parsedData: {
        name: '张三',
        phone: '138****8888',
        email: 'zhangsan@example.com',
        skills: ['React', 'Vue', 'TypeScript', 'Node.js', 'Webpack', 'CSS3', 'HTML5'],
        summary: '5年前端开发经验，精通React和Vue生态，有大型项目架构经验。',
        yearsOfExperience: 5,
        education: [
          { school: '北京大学', degree: '本科', major: '计算机科学与技术', startDate: '2015-09', endDate: '2019-06' },
        ],
        workExperience: [
          { company: '字节跳动', position: '高级前端工程师', startDate: '2021-03', endDate: '至今', description: '负责抖音Web端核心功能开发' },
          { company: '阿里巴巴', position: '前端开发工程师', startDate: '2019-07', endDate: '2021-02', description: '参与淘宝首页改版项目' },
        ],
      },
      matchHistory: [],
    },
    {
      id: generateId(),
      name: '全栈开发-详细版',
      fileName: '张三_全栈工程师.docx',
      fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      fileSize: 180 * 1024,
      uploadedAt: getDaysAgo(7),
      isParsed: true,
      parsedData: {
        name: '张三',
        phone: '138****8888',
        email: 'zhangsan@example.com',
        skills: ['React', 'Node.js', 'Express', 'MongoDB', 'MySQL', 'Docker', 'Kubernetes'],
        summary: '5年开发经验，前后端技术栈全面，熟悉DevOps流程。',
        yearsOfExperience: 5,
        education: [
          { school: '北京大学', degree: '本科', major: '软件工程', startDate: '2015-09', endDate: '2019-06' },
        ],
        workExperience: [
          { company: '腾讯科技', position: '全栈工程师', startDate: '2020-01', endDate: '至今', description: '负责企业级SaaS产品全栈开发' },
        ],
      },
      matchHistory: [],
    },
  ];

  return resumes;
}

export function generateResumeMatch(resumeId: string, job: Job): ResumeMatch {
  const baseScore = randomInt(60, 85);
  const skillMatch = randomInt(65, 90);
  const experienceMatch = randomInt(55, 85);
  const educationMatch = randomInt(70, 95);

  const suggestions = [
    '建议突出React项目经验，与岗位要求更匹配',
    '可补充TypeScript相关项目经历',
    '建议增加性能优化相关经验描述',
    '可添加更多团队协作和项目管理经验',
    '建议强调学习能力和技术广度',
  ];

  return {
    id: generateId(),
    resumeId,
    jobId: job.id,
    jobName: job.position,
    companyName: job.companyName,
    matchScore: baseScore,
    skillMatch,
    experienceMatch,
    educationMatch,
    suggestions: pickRandom(suggestions, randomInt(2, 4)),
    matchedAt: getTodayStr(),
  };
}
