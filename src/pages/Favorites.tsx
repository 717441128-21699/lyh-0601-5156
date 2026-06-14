import { useState } from 'react';
import {
  Star,
  Plus,
  Search,
  Filter,
  MapPin,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ExternalLink,
  ChevronRight,
  Building2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAppStore } from '@/store/useAppStore';
import { formatRelativeDate } from '@/utils';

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

const salaryRanges = [
  { value: 'all', label: '全部薪资' },
  { value: '0-20', label: '20K以下' },
  { value: '20-30', label: '20-30K' },
  { value: '30-50', label: '30-50K' },
  { value: '50-100', label: '50K以上' },
];

export function Favorites() {
  const { favoriteJobs, deleteFavoriteJob } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [salaryFilter, setSalaryFilter] = useState('all');

  const filteredJobs = favoriteJobs.filter((job) => {
    const matchesSearch =
      job.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.position.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIndustry = industryFilter === 'all' || job.industry === industryFilter;
    
    let matchesSalary = true;
    if (salaryFilter !== 'all') {
      const [min, max] = salaryFilter.split('-').map(Number);
      if (max) {
        matchesSalary = job.salaryMin >= min && job.salaryMax <= max;
      } else {
        matchesSalary = job.salaryMin >= min;
      }
    }
    
    return matchesSearch && matchesIndustry && matchesSalary;
  });

  const getCompetitivenessColor = (score: number) => {
    if (score >= 80) return 'text-success-600';
    if (score >= 60) return 'text-warning-600';
    return 'text-danger-600';
  };

  const getCompetitivenessBg = (score: number) => {
    if (score >= 80) return 'bg-success-500';
    if (score >= 60) return 'bg-warning-500';
    return 'bg-danger-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">职位收藏</h1>
          <p className="text-gray-500 mt-1">共收藏 {favoriteJobs.length} 个职位</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          收藏职位
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary-100 rounded-xl">
              <Star className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{favoriteJobs.length}</p>
              <p className="text-sm text-gray-500">收藏职位数</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-success-100 rounded-xl">
              <TrendingUp className="w-5 h-5 text-success-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {favoriteJobs.filter(j => j.salaryAnalysis && j.salaryAnalysis.competitivenessScore >= 70).length}
              </p>
              <p className="text-sm text-gray-500">高竞争力职位</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-warning-100 rounded-xl">
              <DollarSign className="w-5 h-5 text-warning-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {favoriteJobs.length > 0
                  ? Math.round(favoriteJobs.reduce((sum, j) => sum + (j.salaryMin + j.salaryMax) / 2, 0) / favoriteJobs.length) + 'K'
                  : '-'}
              </p>
              <p className="text-sm text-gray-500">平均薪资</p>
            </div>
          </div>
        </Card>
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
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white
                         focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {industryOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <select
              value={salaryFilter}
              onChange={(e) => setSalaryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white
                         focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {salaryRanges.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </Card.Body>
      </Card>

      {filteredJobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredJobs.map((job) => (
            <Card key={job.id} hover>
              <Card.Body className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{job.position}</h3>
                      <p className="text-sm text-gray-500">{job.companyName}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm('确定取消收藏吗？')) {
                        deleteFavoriteJob(job.id);
                      }
                    }}
                    className="p-1.5 text-warning-500 hover:bg-warning-50 rounded-lg transition-colors"
                  >
                    <Star className="w-5 h-5 fill-warning-500" />
                  </button>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <DollarSign className="w-4 h-4 text-success-500" />
                    <span className="font-semibold text-gray-900">
                      {job.salaryMin}-{job.salaryMax}K
                    </span>
                    <span className="text-gray-400">· {job.industry}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{job.location}</span>
                  </div>
                </div>

                {job.tags && job.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {job.tags.map((tag, index) => (
                      <Badge key={index} variant="primary" size="sm">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                {job.salaryAnalysis && (
                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">薪资竞争力</span>
                      <div className="flex items-center gap-1">
                        <span className={`text-sm font-semibold ${getCompetitivenessColor(job.salaryAnalysis.competitivenessScore)}`}>
                          {job.salaryAnalysis.competitivenessScore}分
                        </span>
                        {job.salaryAnalysis.competitivenessScore >= 70 ? (
                          <TrendingUp className="w-4 h-4 text-success-500" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-danger-500" />
                        )}
                      </div>
                    </div>
                    <Progress
                      value={job.salaryAnalysis.competitivenessScore}
                      size="sm"
                      color={job.salaryAnalysis.competitivenessScore >= 70 ? 'success' : job.salaryAnalysis.competitivenessScore >= 50 ? 'warning' : 'danger'}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      市场平均: {job.salaryAnalysis.marketAvg}K
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-gray-400">
                    收藏于 {formatRelativeDate(job.favoritedAt)}
                  </span>
                  {job.jobUrl && (
                    <button className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
                      查看详情
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="search"
          title="暂无匹配的职位"
          description="试试调整筛选条件，或添加新的收藏职位"
        />
      )}
    </div>
  );
}
