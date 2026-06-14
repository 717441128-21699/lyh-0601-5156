import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  TrendingUp,
  AlertCircle,
  Star,
  Video,
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Rating } from '@/components/ui/Rating';
import { Progress } from '@/components/ui/Progress';
import { useAppStore } from '@/store/useAppStore';
import { formatDate, getCategoryColor } from '@/utils';
import { INTERVIEW_TYPE_LABELS, QUESTION_CATEGORY_LABELS } from '@/types';
import type { InterviewType, QuestionCategory } from '@/types';

export function InterviewDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getInterviewById } = useAppStore();
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());

  const interview = getInterviewById(id || '');

  if (!interview) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">面试记录不存在</h2>
        <p className="text-gray-500 mb-4">该面试记录可能已被删除或不存在</p>
        <Button onClick={() => navigate('/interviews')}>返回面试列表</Button>
      </div>
    );
  }

  const getInterviewIcon = (type: InterviewType) => {
    switch (type) {
      case 'phone': return Phone;
      case 'video': return Video;
      case 'onsite': return MapPin;
      default: return MessageSquare;
    }
  };

  const Icon = getInterviewIcon(interview.interviewType);

  const toggleQuestion = (questionId: string) => {
    const newExpanded = new Set(expandedQuestions);
    if (newExpanded.has(questionId)) {
      newExpanded.delete(questionId);
    } else {
      newExpanded.add(questionId);
    }
    setExpandedQuestions(newExpanded);
  };

  const categoryStats = ['technical', 'behavioral', 'comprehensive'].map(cat => ({
    category: cat as QuestionCategory,
    count: interview.questions.filter(q => q.category === cat).length,
    avgRating: interview.questions.filter(q => q.category === cat).length > 0
      ? interview.questions.filter(q => q.category === cat).reduce((sum, q) => sum + q.rating, 0) / interview.questions.filter(q => q.category === cat).length
      : 0,
  }));

  const overallAvgRating = interview.questions.length > 0
    ? interview.questions.reduce((sum, q) => sum + q.rating, 0) / interview.questions.length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/interviews')}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{interview.companyName}</h1>
            <p className="text-gray-500">{interview.position} · 第{interview.round}轮面试</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">编辑</Button>
          <Button variant="ghost" size="sm">删除</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">面试详情</h2>
            </Card.Header>
            <Card.Body>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-info-50 rounded-lg">
                    <Calendar className="w-5 h-5 text-info-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">面试日期</p>
                    <p className="text-sm font-medium text-gray-900">{formatDate(interview.date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-success-50 rounded-lg">
                    <Clock className="w-5 h-5 text-success-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">面试时长</p>
                    <p className="text-sm font-medium text-gray-900">{interview.duration}分钟</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-warning-50 rounded-lg">
                    <Icon className="w-5 h-5 text-warning-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">面试形式</p>
                    <p className="text-sm font-medium text-gray-900">{INTERVIEW_TYPE_LABELS[interview.interviewType]}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-50 rounded-lg">
                    <Star className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">整体评分</p>
                    <div className="flex items-center gap-1">
                      <Rating value={interview.overallRating} size="sm" />
                    </div>
                  </div>
                </div>
              </div>

              {interview.interviewer && (
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg mb-4">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">面试官</p>
                    <p className="font-medium text-gray-900">{interview.interviewer}</p>
                  </div>
                </div>
              )}

              {interview.feedback && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">面试评价</h3>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 leading-relaxed">{interview.feedback}</p>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>

          <Card>
            <Card.Header className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">面试问题</h2>
              <Badge variant="primary">{interview.questions.length} 个问题</Badge>
            </Card.Header>
            <Card.Body className="space-y-3">
              {interview.questions.map((question) => {
                const isExpanded = expandedQuestions.has(question.id);
                return (
                  <div
                    key={question.id}
                    className="border border-gray-200 rounded-xl overflow-hidden"
                  >
                    <div
                      className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => toggleQuestion(question.id)}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 ${getCategoryColor(question.category)}`}>
                          {QUESTION_CATEGORY_LABELS[question.category]}
                        </span>
                        <p className="font-medium text-gray-900 truncate">{question.question}</p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <Rating value={question.rating} size="sm" />
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </div>
                    {isExpanded && (
                      <div className="px-4 pb-4 border-t border-gray-100 pt-3">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">我的回答</h4>
                        <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg">
                          {question.answer || '暂无记录'}
                        </p>
                        {question.tags && question.tags.length > 0 && (
                          <div className="flex items-center gap-2 mt-3">
                            {question.tags.map((tag, idx) => (
                              <span key={idx} className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </Card.Body>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">复盘分析</h2>
            </Card.Header>
            <Card.Body className="space-y-4">
              <div className="text-center py-2">
                <div className="text-4xl font-bold text-gray-900">{overallAvgRating.toFixed(1)}</div>
                <p className="text-sm text-gray-500 mt-1">综合表现评分</p>
                <Progress value={overallAvgRating * 20} color="primary" className="mt-3" />
              </div>

              <div className="space-y-3 pt-3 border-t border-gray-100">
                {categoryStats.map((stat) => (
                  <div key={stat.category}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">{QUESTION_CATEGORY_LABELS[stat.category]}</span>
                      <span className="font-medium text-gray-900">{stat.avgRating.toFixed(1)}</span>
                    </div>
                    <Progress value={stat.avgRating * 20} size="sm" color="primary" />
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>

          {interview.strengths && interview.strengths.length > 0 && (
            <Card>
              <Card.Header>
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <ThumbsUp className="w-4 h-4 text-success-500" />
                  优势总结
                </h3>
              </Card.Header>
              <Card.Body>
                <ul className="space-y-2">
                  {interview.strengths.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="w-1.5 h-1.5 bg-success-500 rounded-full mt-2 flex-shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </Card.Body>
            </Card>
          )}

          {interview.weaknesses && interview.weaknesses.length > 0 && (
            <Card>
              <Card.Header>
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <ThumbsDown className="w-4 h-4 text-warning-500" />
                  待提升方向
                </h3>
              </Card.Header>
              <Card.Body>
                <ul className="space-y-2">
                  {interview.weaknesses.map((w, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="w-1.5 h-1.5 bg-warning-500 rounded-full mt-2 flex-shrink-0" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </Card.Body>
            </Card>
          )}

          <Card>
            <Card.Header>
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary-500" />
                强化建议
              </h3>
            </Card.Header>
            <Card.Body>
              <div className="space-y-3">
                <div className="p-3 bg-primary-50 rounded-lg">
                  <p className="text-sm text-primary-800 font-medium">技术深度</p>
                  <p className="text-xs text-primary-600 mt-1">
                    加强底层原理学习，多练习手写代码
                  </p>
                </div>
                <div className="p-3 bg-success-50 rounded-lg">
                  <p className="text-sm text-success-800 font-medium">项目经验</p>
                  <p className="text-xs text-success-600 mt-1">
                    准备更多项目细节，突出个人贡献
                  </p>
                </div>
                <div className="p-3 bg-warning-50 rounded-lg">
                  <p className="text-sm text-warning-800 font-medium">沟通表达</p>
                  <p className="text-xs text-warning-600 mt-1">
                    使用STAR法则回答问题，条理更清晰
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
}
