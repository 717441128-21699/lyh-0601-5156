import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  User,
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  Code,
  FileCheck,
  Target,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { Select } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';
import { formatFileSize, formatDate } from '@/utils';

export function ResumeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getResumeById, jobs, addResumeMatch } = useAppStore();
  const resume = getResumeById(id || '');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [showMatchResult, setShowMatchResult] = useState(false);

  if (!resume) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">简历不存在</h2>
        <p className="text-gray-500 mb-4">该简历可能已被删除或不存在</p>
        <Button onClick={() => navigate('/resumes')}>返回简历列表</Button>
      </div>
    );
  }

  const parsed = resume.parsedData;

  const handleMatch = () => {
    if (!selectedJobId) return;
    const job = jobs.find(j => j.id === selectedJobId);
    if (job) {
      addResumeMatch(resume.id, job);
      setShowMatchResult(true);
    }
  };

  const latestMatch = resume.matchHistory?.[resume.matchHistory.length - 1];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/resumes')}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{resume.name}</h1>
          <p className="text-gray-500 text-sm">{resume.fileName} · {formatFileSize(resume.fileSize)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <FileCheck className="w-4 h-4 mr-2" />
            重新解析
          </Button>
          <Button size="sm">
            下载简历
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <Card.Header>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">简历解析结果</h2>
                {resume.isParsed ? (
                  <Badge variant="success">已解析</Badge>
                ) : (
                  <Badge variant="warning">待解析</Badge>
                )}
              </div>
            </Card.Header>
            <Card.Body className="space-y-6">
              {parsed ? (
                <>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <User className="w-4 h-4 text-primary-600" />
                      基本信息
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">姓名</p>
                        <p className="font-medium text-gray-900">{parsed.name || '未识别'}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">手机</p>
                        <p className="font-medium text-gray-900">{parsed.phone || '未识别'}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">邮箱</p>
                        <p className="font-medium text-gray-900 text-sm">{parsed.email || '未识别'}</p>
                      </div>
                    </div>
                  </div>

                  {parsed.summary && (
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary-600" />
                        个人简介
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 rounded-lg p-4">
                        {parsed.summary}
                      </p>
                    </div>
                  )}

                  {parsed.workExperience && parsed.workExperience.length > 0 && (
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-primary-600" />
                        工作经历
                        <Badge variant="primary" size="sm">{parsed.workExperience.length} 段</Badge>
                      </h3>
                      <div className="space-y-3">
                        {parsed.workExperience.map((exp, index) => (
                          <div key={index} className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-gray-900">{exp.position}</p>
                                <p className="text-sm text-gray-600">{exp.company}</p>
                              </div>
                              <span className="text-xs text-gray-500">
                                {exp.startDate} - {exp.endDate}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-2">{exp.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {parsed.education && parsed.education.length > 0 && (
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-primary-600" />
                        教育背景
                      </h3>
                      <div className="space-y-3">
                        {parsed.education.map((edu, index) => (
                          <div key={index} className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-gray-900">{edu.school}</p>
                                <p className="text-sm text-gray-600">{edu.degree} · {edu.major}</p>
                              </div>
                              <span className="text-xs text-gray-500">
                                {edu.startDate} - {edu.endDate}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {parsed.skills && parsed.skills.length > 0 && (
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <Code className="w-4 h-4 text-primary-600" />
                        技能标签
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {parsed.skills.map((skill, index) => (
                          <Badge key={index} variant="primary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 mb-4">简历尚未解析</p>
                  <Button>立即解析</Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">智能匹配</h2>
            </Card.Header>
            <Card.Body className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  选择目标职位
                </label>
                <select
                  value={selectedJobId}
                  onChange={(e) => setSelectedJobId(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm
                             bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">请选择一个职位</option>
                  {jobs.map(job => (
                    <option key={job.id} value={job.id}>
                      {job.position} - {job.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                className="w-full"
                onClick={handleMatch}
                disabled={!selectedJobId}
              >
                <Target className="w-4 h-4 mr-2" />
                开始匹配分析
              </Button>

              {latestMatch && showMatchResult && (
                <div className="pt-4 border-t border-gray-100 space-y-4">
                  <div className="text-center">
                    <div className="relative inline-flex items-center justify-center">
                      <svg className="w-24 h-24">
                        <circle
                          className="text-gray-200"
                          strokeWidth="8"
                          stroke="currentColor"
                          fill="transparent"
                          r="40"
                          cx="48"
                          cy="48"
                        />
                        <circle
                          className="text-primary-600"
                          strokeWidth="8"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="transparent"
                          r="40"
                          cx="48"
                          cy="48"
                          strokeDasharray={`${latestMatch.matchScore * 2.51} 251`}
                          transform="rotate(-90 48 48)"
                        />
                      </svg>
                      <span className="absolute text-2xl font-bold text-gray-900">
                        {latestMatch.matchScore}%
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">匹配度评分</p>
                    <p className="text-xs text-gray-400">
                      {latestMatch.companyName} · {latestMatch.jobName}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600">技能匹配</span>
                        <span className="font-medium text-gray-900">{latestMatch.skillMatch}%</span>
                      </div>
                      <Progress value={latestMatch.skillMatch} color="success" size="sm" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600">经验匹配</span>
                        <span className="font-medium text-gray-900">{latestMatch.experienceMatch}%</span>
                      </div>
                      <Progress value={latestMatch.experienceMatch} color="warning" size="sm" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600">学历匹配</span>
                        <span className="font-medium text-gray-900">{latestMatch.educationMatch}%</span>
                      </div>
                      <Progress value={latestMatch.educationMatch} color="info" size="sm" />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100">
                    <h4 className="font-medium text-gray-900 mb-3">优化建议</h4>
                    <ul className="space-y-2">
                      {latestMatch.suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                          <TrendingUp className="w-4 h-4 text-warning-500 flex-shrink-0 mt-0.5" />
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">简历信息</h2>
            </Card.Header>
            <Card.Body className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">文件格式</span>
                <span className="text-gray-700">{resume.fileType.split('/')[1]?.toUpperCase() || '未知'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">文件大小</span>
                <span className="text-gray-700">{formatFileSize(resume.fileSize)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">上传时间</span>
                <span className="text-gray-700">{formatDate(resume.uploadedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">匹配次数</span>
                <span className="text-gray-700">{resume.matchHistory?.length || 0} 次</span>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
}
