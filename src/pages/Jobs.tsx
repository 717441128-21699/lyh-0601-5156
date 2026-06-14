import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Plus,
  Search,
  Filter,
  MapPin,
  DollarSign,
  Clock,
  ChevronRight,
  Trash2,
  Edit3,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input, TextArea, Select } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAppStore } from '@/store/useAppStore';
import { formatRelativeDate, getStatusColor } from '@/utils';
import type { JobStatus } from '@/types';
import { JOB_STATUS_LABELS } from '@/types';

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待投递' },
  { value: 'applied', label: '已投递' },
  { value: 'written_test', label: '笔试' },
  { value: 'interview', label: '面试' },
  { value: 'offer', label: '录用' },
  { value: 'rejected', label: '拒绝' },
  { value: 'archived', label: '已归档' },
];

const industryOptions = [
  { value: 'all', label: '全部行业' },
  { value: '互联网', label: '互联网' },
  { value: '金融', label: '金融' },
  { value: '教育', label: '教育' },
  { value: '医疗', label: '医疗' },
  { value: '电商', label: '电商' },
  { value: '游戏', label: '游戏' },
  { value: '人工智能', label: '人工智能' },
  { value: '企业服务', label: '企业服务' },
];

export function Jobs() {
  const navigate = useNavigate();
  const { jobs, addJob, deleteJob, updateJobStatus } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newJob, setNewJob] = useState({
    companyName: '',
    position: '',
    industry: '互联网',
    salaryMin: 15,
    salaryMax: 25,
    location: '北京',
    jobDescription: '',
    requirements: '',
    status: 'pending' as JobStatus,
    notes: '',
  });

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.position.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
    const matchesIndustry = industryFilter === 'all' || job.industry === industryFilter;
    return matchesSearch && matchesStatus && matchesIndustry;
  });

  const handleAddJob = () => {
    if (!newJob.companyName || !newJob.position) return;

    addJob({
      ...newJob,
      requirements: newJob.requirements.split('\n').filter(r => r.trim()),
      salaryMin: Number(newJob.salaryMin),
      salaryMax: Number(newJob.salaryMax),
    });

    setNewJob({
      companyName: '',
      position: '',
      industry: '互联网',
      salaryMin: 15,
      salaryMax: 25,
      location: '北京',
      jobDescription: '',
      requirements: '',
      status: 'pending',
      notes: '',
    });
    setIsAddModalOpen(false);
  };

  const handleStatusChange = (jobId: string, newStatus: JobStatus) => {
    updateJobStatus(jobId, newStatus);
  };

  const getNextAction = (status: JobStatus): string => {
    const actions: Record<JobStatus, string> = {
      pending: '准备简历，尽快投递',
      applied: '等待HR反馈，可跟进',
      written_test: '准备笔试，复习基础知识',
      interview: '准备面试，研究公司背景',
      offer: '评估薪资，考虑是否接受',
      rejected: '总结经验，继续投递',
      archived: '已归档',
    };
    return actions[status];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">职位管理</h1>
          <p className="text-gray-500 mt-1">共 {jobs.length} 个投递职位</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          添加职位
        </Button>
      </div>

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
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white
                         focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {statusOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white
                         focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {industryOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </Card.Body>
      </Card>

      {filteredJobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredJobs.map((job) => (
            <Card key={job.id} hover onClick={() => navigate(`/jobs/${job.id}`)} className="overflow-hidden">
              <Card.Body className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{job.position}</h3>
                      <p className="text-sm text-gray-500">{job.companyName}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                    {JOB_STATUS_LABELS[job.status]}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    <span>{job.salaryMin}-{job.salaryMax}K</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>{formatRelativeDate(job.updatedAt)}更新</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-1.5">下一步行动</p>
                  <p className="text-sm text-primary-600 font-medium">
                    {getNextAction(job.status)}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <select
                    value={job.status}
                    onChange={(e) => handleStatusChange(job.id, e.target.value as JobStatus)}
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs px-2 py-1.5 border border-gray-200 rounded-lg bg-white
                               focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {statusOptions.filter(o => o.value !== 'all').map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="编辑"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('确定删除这个职位吗？')) {
                          deleteJob(job.id);
                        }
                      }}
                      className="p-1.5 text-gray-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="job"
          title="暂无职位"
          description="开始添加你的第一个投递职位，跟踪求职进度"
          action={
            <Button onClick={() => setIsAddModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              添加职位
            </Button>
          }
        />
      )}

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="添加新职位"
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="公司名称"
              value={newJob.companyName}
              onChange={(e) => setNewJob({ ...newJob, companyName: e.target.value })}
              placeholder="请输入公司名称"
            />
            <Input
              label="职位名称"
              value={newJob.position}
              onChange={(e) => setNewJob({ ...newJob, position: e.target.value })}
              placeholder="请输入职位名称"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Select
              label="行业"
              value={newJob.industry}
              onChange={(e) => setNewJob({ ...newJob, industry: e.target.value })}
              options={industryOptions.filter(o => o.value !== 'all')}
            />
            <Input
              label="工作地点"
              value={newJob.location}
              onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
              placeholder="如：北京"
            />
            <Select
              label="当前状态"
              value={newJob.status}
              onChange={(e) => setNewJob({ ...newJob, status: e.target.value as JobStatus })}
              options={statusOptions.filter(o => o.value !== 'all')}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="薪资下限 (K)"
              type="number"
              value={newJob.salaryMin}
              onChange={(e) => setNewJob({ ...newJob, salaryMin: Number(e.target.value) })}
            />
            <Input
              label="薪资上限 (K)"
              type="number"
              value={newJob.salaryMax}
              onChange={(e) => setNewJob({ ...newJob, salaryMax: Number(e.target.value) })}
            />
          </div>

          <TextArea
            label="职位描述"
            value={newJob.jobDescription}
            onChange={(e) => setNewJob({ ...newJob, jobDescription: e.target.value })}
            placeholder="请输入职位描述..."
            rows={3}
          />

          <TextArea
            label="职位要求"
            value={newJob.requirements}
            onChange={(e) => setNewJob({ ...newJob, requirements: e.target.value })}
            placeholder="每行一条要求..."
            rows={3}
          />

          <TextArea
            label="备注"
            value={newJob.notes}
            onChange={(e) => setNewJob({ ...newJob, notes: e.target.value })}
            placeholder="添加一些备注信息..."
            rows={2}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAddJob}>
              添加职位
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
