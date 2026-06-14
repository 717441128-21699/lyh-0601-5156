import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  MessageSquare,
  Award,
  TrendingUp,
  Plus,
  Upload,
  Calendar,
  CheckCircle2,
  Clock,
  ChevronRight,
  Target,
  BookOpen,
  Zap,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { useAppStore } from '@/store/useAppStore';
import { formatRelativeDate, getTodayStr, isDatePast } from '@/utils';
import { JOB_STATUS_LABELS } from '@/types';

function generateMockTrendData() {
  const data = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    data.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      投递量: Math.floor(Math.random() * 8) + 2,
      面试数: Math.floor(Math.random() * 4),
    });
  }
  return data;
}

const trendData = generateMockTrendData();

export function Dashboard() {
  const navigate = useNavigate();
  const { getStatistics, jobs, tasks, interviews } = useAppStore();
  const stats = getStatistics();

  const todayTasks = tasks.filter(t => t.targetDate === getTodayStr());
  const completedTodayTasks = todayTasks.filter(t => t.isCompleted).length;
  
  const recentJobs = jobs.slice(0, 5);
  const upcomingInterviews = interviews
    .filter(i => !isDatePast(i.date))
    .slice(0, 3);

  const statCards = [
    {
      title: '投递总数',
      value: stats.totalJobs,
      icon: Briefcase,
      color: 'info',
      change: '+12%',
      trend: 'up',
    },
    {
      title: '面试次数',
      value: stats.totalInterviews,
      icon: MessageSquare,
      color: 'warning',
      change: '+8%',
      trend: 'up',
    },
    {
      title: '录用数量',
      value: stats.totalOffers,
      icon: Award,
      color: 'success',
      change: '+25%',
      trend: 'up',
    },
    {
      title: '面试通过率',
      value: `${stats.successRate}%`,
      icon: TrendingUp,
      color: 'primary',
      change: '+5%',
      trend: 'up',
    },
  ];

  const quickActions = [
    { label: '添加职位', icon: Plus, color: 'bg-info-500', action: () => navigate('/jobs') },
    { label: '上传简历', icon: Upload, color: 'bg-success-500', action: () => navigate('/resumes') },
    { label: '记录面试', icon: MessageSquare, color: 'bg-warning-500', action: () => navigate('/interviews') },
    { label: '添加任务', icon: Target, color: 'bg-primary-600', action: () => navigate('/tasks') },
  ];

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-gray-100 text-gray-700',
      applied: 'bg-info-100 text-info-700',
      written_test: 'bg-warning-100 text-warning-700',
      interview: 'bg-warning-100 text-warning-700',
      offer: 'bg-success-100 text-success-700',
      rejected: 'bg-danger-100 text-danger-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">求职概览</h1>
          <p className="text-gray-500 mt-1">跟踪你的求职进度，把握每一个机会</p>
        </div>
        <Button onClick={() => navigate('/jobs')}>
          <Plus className="w-4 h-4 mr-2" />
          新增投递
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index} className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                </div>
                <div className={`p-2.5 rounded-xl bg-${card.color}-50`}>
                  <Icon className={`w-5 h-5 text-${card.color}-600`} />
                </div>
              </div>
              <div className="flex items-center mt-3 text-sm">
                <TrendingUp className="w-4 h-4 text-success-500 mr-1" />
                <span className="text-success-600 font-medium">{card.change}</span>
                <span className="text-gray-400 ml-2">较上周</span>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <Card.Header className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">投递趋势</h2>
            <Badge variant="primary">近30天</Badge>
          </Card.Header>
          <Card.Body>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                  />
                  <Bar dataKey="投递量" fill="#486581" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="面试数" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>
            <h2 className="text-lg font-semibold text-gray-900">快捷操作</h2>
          </Card.Header>
          <Card.Body>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <button
                    key={index}
                    onClick={action.action}
                    className="flex flex-col items-center justify-center p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors group"
                  >
                    <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{action.label}</span>
                  </button>
                );
              })}
            </div>
          </Card.Body>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <Card.Header className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">最近投递</h2>
            <button
              onClick={() => navigate('/jobs')}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center"
            >
              查看全部
              <ChevronRight className="w-4 h-4" />
            </button>
          </Card.Header>
          <Card.Body className="p-0">
            <div className="divide-y divide-gray-100">
              {recentJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => navigate(`/jobs/${job.id}`)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                      <Briefcase className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{job.position}</p>
                      <p className="text-sm text-gray-500">{job.companyName} · {job.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-400">{formatRelativeDate(job.updatedAt)}</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                      {JOB_STATUS_LABELS[job.status]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">今日任务</h2>
            <span className="text-sm text-gray-500">
              {completedTodayTasks}/{todayTasks.length} 已完成
            </span>
          </Card.Header>
          <Card.Body className="space-y-3">
            <Progress
              value={completedTodayTasks}
              max={todayTasks.length || 1}
              color="success"
              className="mb-4"
            />
            {todayTasks.slice(0, 4).map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <CheckCircle2
                  className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                    task.isCompleted ? 'text-success-500' : 'text-gray-300'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${task.isCompleted ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      task.type === 'application' ? 'bg-info-100 text-info-700' : 'bg-success-100 text-success-700'
                    }`}>
                      {task.type === 'application' ? '投递任务' : '学习任务'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {todayTasks.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">今日暂无任务</p>
              </div>
            )}
            <button
              onClick={() => navigate('/tasks')}
              className="w-full text-center text-sm text-primary-600 hover:text-primary-700 py-2"
            >
              查看全部任务 →
            </button>
          </Card.Body>
        </Card>
      </div>

      {upcomingInterviews.length > 0 && (
        <Card>
          <Card.Header>
            <h2 className="text-lg font-semibold text-gray-900">即将到来的面试</h2>
          </Card.Header>
          <Card.Body>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {upcomingInterviews.map((interview) => (
                <div
                  key={interview.id}
                  className="p-4 bg-gradient-to-br from-warning-50 to-orange-50 rounded-xl cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => navigate(`/interviews/${interview.id}`)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="warning">第{interview.round}轮</Badge>
                    <Calendar className="w-4 h-4 text-warning-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{interview.companyName}</h3>
                  <p className="text-sm text-gray-600 mb-3">{interview.position}</p>
                  <div className="flex items-center text-sm text-gray-500">
                    <Clock className="w-4 h-4 mr-1" />
                    {interview.date} · {interview.duration}分钟
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}
