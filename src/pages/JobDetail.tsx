import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Building2,
  FileText,
  Calendar,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAppStore } from '@/store/useAppStore';
import { formatDate, formatRelativeDate, getStatusColor } from '@/utils';
import { JOB_STATUS_LABELS } from '@/types';
import type { JobStatus } from '@/types';

export function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getJobById, getStatusHistoriesByJobId, updateJobStatus, deleteJob } = useAppStore();
  
  const job = getJobById(id || '');
  const histories = getStatusHistoriesByJobId(id || '');

  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">职位不存在</h2>
        <p className="text-gray-500 mb-4">该职位可能已被删除或不存在</p>
        <Button onClick={() => navigate('/jobs')}>返回职位列表</Button>
      </div>
    );
  }

  const handleDelete = () => {
    if (confirm('确定删除这个职位吗？删除后无法恢复。')) {
      deleteJob(job.id);
      navigate('/jobs');
    }
  };

  const statusOrder: JobStatus[] = ['pending', 'applied', 'written_test', 'interview', 'offer', 'rejected'];
  const currentIndex = statusOrder.indexOf(job.status);

  const nextStatus = (): string => {
    if (job.status === 'offer' || job.status === 'rejected' || job.status === 'archived') {
      return '已结束';
    }
    const next = statusOrder[currentIndex + 1];
    return JOB_STATUS_LABELS[next] || '未知';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/jobs')}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{job.position}</h1>
            <p className="text-gray-500">{job.companyName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Edit3 className="w-4 h-4 mr-2" />
            编辑
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDelete}>
            <Trash2 className="w-4 h-4 mr-2" />
            删除
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">职位信息</h2>
            </Card.Header>
            <Card.Body className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-info-50 rounded-lg">
                    <Briefcase className="w-5 h-5 text-info-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">职位</p>
                    <p className="text-sm font-medium text-gray-900">{job.position}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-success-50 rounded-lg">
                    <Building2 className="w-5 h-5 text-success-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">公司</p>
                    <p className="text-sm font-medium text-gray-900">{job.companyName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-warning-50 rounded-lg">
                    <DollarSign className="w-5 h-5 text-warning-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">薪资</p>
                    <p className="text-sm font-medium text-gray-900">{job.salaryMin}-{job.salaryMax}K</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-50 rounded-lg">
                    <MapPin className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">地点</p>
                    <p className="text-sm font-medium text-gray-900">{job.location}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-gray-400" />
                  <h3 className="font-medium text-gray-900">职位描述</h3>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {job.jobDescription || '暂无职位描述'}
                </p>
              </div>

              {job.requirements.length > 0 && (
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="font-medium text-gray-900 mb-3">职位要求</h3>
                  <ul className="space-y-2">
                    {job.requirements.map((req, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                        <CheckCircle2 className="w-4 h-4 text-success-500 flex-shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {job.notes && (
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="font-medium text-gray-900 mb-2">备注</h3>
                  <p className="text-sm text-gray-600">{job.notes}</p>
                </div>
              )}
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">状态时间线</h2>
            </Card.Header>
            <Card.Body>
              <div className="relative">
                {histories.map((history, index) => {
                  const isActive = index === histories.length - 1 && !history.endedAt;
                  return (
                    <div key={history.id} className="flex gap-4 pb-6 last:pb-0">
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full ${
                          isActive ? 'bg-primary-500 ring-4 ring-primary-100' : 'bg-gray-300'
                        }`} />
                        {index < histories.length - 1 && (
                          <div className="w-0.5 h-full bg-gray-200 mt-1" />
                        )}
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(history.status)}`}>
                              {JOB_STATUS_LABELS[history.status]}
                            </span>
                            {isActive && (
                              <Badge variant="primary" size="sm">进行中</Badge>
                            )}
                          </div>
                          {history.durationDays && (
                            <span className="text-xs text-gray-500">
                              持续 {history.durationDays} 天
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          开始时间：{formatDate(history.startedAt)}
                        </p>
                        {history.endedAt && (
                          <p className="text-sm text-gray-500">
                            结束时间：{formatDate(history.endedAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card.Body>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">当前状态</h2>
            </Card.Header>
            <Card.Body className="space-y-4">
              <div className="text-center py-4">
                <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(job.status)}`}>
                  {JOB_STATUS_LABELS[job.status]}
                </div>
                <p className="text-sm text-gray-500 mt-3">
                  下一阶段：<span className="font-medium text-gray-700">{nextStatus()}</span>
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">创建时间</span>
                  <span className="text-gray-700">{formatDate(job.createdAt)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">最近更新</span>
                  <span className="text-gray-700">{formatRelativeDate(job.updatedAt)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">行业</span>
                  <span className="text-gray-700">{job.industry}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-sm font-medium text-gray-900 mb-3">快速状态更新</h3>
                <div className="flex flex-wrap gap-2">
                  {statusOrder.map((status) => (
                    <button
                      key={status}
                      onClick={() => updateJobStatus(job.id, status)}
                      className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                        job.status === status
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {JOB_STATUS_LABELS[status]}
                    </button>
                  ))}
                </div>
              </div>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">下一步行动</h2>
            </Card.Header>
            <Card.Body>
              <div className="bg-primary-50 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <Calendar className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-primary-900">准备面试</h3>
                    <p className="text-sm text-primary-700 mt-1">
                      研究公司背景，准备常见面试问题，复习技术要点。
                    </p>
                    <Button variant="outline" size="sm" className="mt-3 w-full">
                      查看面试准备指南
                    </Button>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
}
