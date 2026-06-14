import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  Plus,
  Search,
  Calendar,
  Clock,
  Star,
  Filter,
  ChevronRight,
  Video,
  Phone,
  MapPin,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Rating } from '@/components/ui/Rating';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAppStore } from '@/store/useAppStore';
import { formatRelativeDate, getCategoryColor } from '@/utils';
import { INTERVIEW_TYPE_LABELS, QUESTION_CATEGORY_LABELS } from '@/types';
import type { InterviewType, QuestionCategory } from '@/types';

const typeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'phone', label: '电话面试' },
  { value: 'video', label: '视频面试' },
  { value: 'onsite', label: '现场面试' },
];

export function Interviews() {
  const navigate = useNavigate();
  const { interviews, questions } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [activeTab, setActiveTab] = useState<'records' | 'questions'>('records');

  const filteredInterviews = interviews.filter((interview) => {
    const matchesSearch =
      interview.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      interview.position.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || interview.interviewType === typeFilter;
    return matchesSearch && matchesType;
  });

  const getInterviewIcon = (type: InterviewType) => {
    switch (type) {
      case 'phone':
        return Phone;
      case 'video':
        return Video;
      case 'onsite':
        return MapPin;
      default:
        return MessageSquare;
    }
  };

  const questionCategories = ['technical', 'behavioral', 'comprehensive'] as QuestionCategory[];
  const categoryStats = questionCategories.map(cat => ({
    category: cat,
    count: questions.filter(q => q.category === cat).length,
    avgRating: questions.filter(q => q.category === cat).length > 0
      ? questions.filter(q => q.category === cat).reduce((sum, q) => sum + q.rating, 0) / questions.filter(q => q.category === cat).length
      : 0,
  }));

  const recentQuestions = questions.slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">面试复盘</h1>
          <p className="text-gray-500 mt-1">共 {interviews.length} 次面试记录</p>
        </div>
        <Button onClick={() => {}}>
          <Plus className="w-4 h-4 mr-2" />
          记录面试
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-info-100 rounded-xl">
              <MessageSquare className="w-5 h-5 text-info-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{interviews.length}</p>
              <p className="text-sm text-gray-500">总面试数</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-success-100 rounded-xl">
              <Star className="w-5 h-5 text-success-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {interviews.length > 0
                  ? (interviews.reduce((sum, i) => sum + i.overallRating, 0) / interviews.length).toFixed(1)
                  : 0}
              </p>
              <p className="text-sm text-gray-500">平均评分</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-warning-100 rounded-xl">
              <Calendar className="w-5 h-5 text-warning-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {interviews.filter(i => new Date(i.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}
              </p>
              <p className="text-sm text-gray-500">本周面试</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary-100 rounded-xl">
              <Clock className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(interviews.reduce((sum, i) => sum + i.duration, 0) / 60)}h
              </p>
              <p className="text-sm text-gray-500">总面试时长</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="border-b border-gray-200">
        <nav className="flex gap-6">
          <button
            onClick={() => setActiveTab('records')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'records'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            面试记录
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'questions'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            问题库
          </button>
        </nav>
      </div>

      {activeTab === 'records' ? (
        <>
          <Card>
            <Card.Body className="flex flex-wrap items-center gap-4">
              <div className="relative flex-1 min-w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索公司或职位..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm
                             placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500
                             focus:border-transparent focus:bg-white transition-all"
                />
              </div>
              <div className="flex items-center gap-3">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white
                             focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {typeOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </Card.Body>
          </Card>

          {filteredInterviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredInterviews.map((interview) => {
                const Icon = getInterviewIcon(interview.interviewType);
                return (
                  <Card
                    key={interview.id}
                    hover
                    onClick={() => navigate(`/interviews/${interview.id}`)}
                  >
                    <Card.Body className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-primary-100 rounded-xl">
                            <Icon className="w-5 h-5 text-primary-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{interview.companyName}</h3>
                            <p className="text-sm text-gray-500">{interview.position}</p>
                          </div>
                        </div>
                        <Badge variant="primary" size="sm">
                          第{interview.round}轮
                        </Badge>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span>{interview.date}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span>{interview.duration}分钟</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Rating value={interview.overallRating} size="sm" />
                          <span className="text-sm text-gray-500">
                            {INTERVIEW_TYPE_LABELS[interview.interviewType]}
                          </span>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>

                      {interview.questions.length > 0 && (
                        <div className="pt-3 border-t border-gray-100">
                          <div className="flex items-center gap-2">
                            {interview.questions.slice(0, 3).map((q, idx) => (
                              <span
                                key={idx}
                                className={`px-2 py-0.5 rounded text-xs ${getCategoryColor(q.category)}`}
                              >
                                {QUESTION_CATEGORY_LABELS[q.category]}
                              </span>
                            ))}
                            {interview.questions.length > 3 && (
                              <span className="text-xs text-gray-400">
                                +{interview.questions.length - 3}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="暂无面试记录"
              description="记录你的面试经历，复盘总结经验"
              action={
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  记录面试
                </Button>
              }
            />
          )}
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {categoryStats.map((stat) => (
              <Card key={stat.category} className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      {QUESTION_CATEGORY_LABELS[stat.category]}
                    </p>
                    <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      平均评分 {stat.avgRating.toFixed(1)}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl ${getCategoryColor(stat.category)}`}>
                    <MessageSquare className="w-6 h-6" />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">面试问题库</h2>
            </Card.Header>
            <Card.Body className="divide-y divide-gray-100">
              {recentQuestions.map((question) => (
                <div key={question.id} className="py-3 flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-gray-900 font-medium">{question.question}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-0.5 rounded text-xs ${getCategoryColor(question.category)}`}>
                        {QUESTION_CATEGORY_LABELS[question.category]}
                      </span>
                      {question.tags?.map((tag, idx) => (
                        <span key={idx} className="text-xs text-gray-500">#{tag}</span>
                      ))}
                    </div>
                  </div>
                  <Rating value={question.rating} size="sm" />
                </div>
              ))}
            </Card.Body>
          </Card>
        </>
      )}
    </div>
  );
}
