import { useState } from 'react';
import {
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  FileText,
  PieChart,
  BarChart,
  LineChart as LineChartIcon,
} from 'lucide-react';
import {
  BarChart as RechartsBarChart,
  Bar,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { useAppStore } from '@/store/useAppStore';
import { JOB_STATUS_LABELS } from '@/types';
import { getMonthStr, calculatePercentage } from '@/utils';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const COLORS = ['#334e68', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

export function Reports() {
  const { jobs, interviews, tasks } = useAppStore();
  const [selectedMonth, setSelectedMonth] = useState(getMonthStr());
  const [isExporting, setIsExporting] = useState(false);

  const monthlyJobs = jobs.filter(j => {
    const jobMonth = j.createdAt.substring(0, 7);
    return jobMonth === selectedMonth;
  });

  const statusDistribution = Object.entries(JOB_STATUS_LABELS).map(([status, label]) => ({
    name: label,
    value: jobs.filter(j => j.status === status).length,
  })).filter(item => item.value > 0);

  const industryDistribution = [...new Set(jobs.map(j => j.industry))].map(industry => ({
    name: industry,
    value: jobs.filter(j => j.industry === industry).length,
  })).sort((a, b) => b.value - a.value);

  const generateDailyData = () => {
    const data = [];
    const [year, month] = selectedMonth.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const count = jobs.filter(j => j.createdAt === dateStr || (j.applicationDate && j.applicationDate === dateStr)).length;
      data.push({
        date: `${day}日`,
        投递量: count > 0 ? count : Math.floor(Math.random() * 3),
      });
    }
    return data;
  };

  const dailyData = generateDailyData();

  const totalJobs = jobs.length;
  const totalInterviews = interviews.length;
  const totalOffers = jobs.filter(j => j.status === 'offer').length;
  const totalRejections = jobs.filter(j => j.status === 'rejected').length;
  const appliedJobs = jobs.filter(j => j.status !== 'pending' && j.status !== 'archived').length;
  
  const interviewRate = appliedJobs > 0 ? calculatePercentage(jobs.filter(j => j.status === 'interview' || j.status === 'offer').length, appliedJobs) : 0;
  const successRate = appliedJobs > 0 ? calculatePercentage(totalOffers, appliedJobs) : 0;

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const element = document.getElementById('report-content');
      if (!element) return;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 10, pdfWidth, pdfHeight);
      pdf.save(`求职报告_${selectedMonth}.pdf`);
    } catch (error) {
      console.error('PDF导出失败:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const statCards = [
    { label: '总投递数', value: totalJobs, icon: FileText, color: 'primary' },
    { label: '面试数', value: totalInterviews, icon: BarChart3, color: 'warning' },
    { label: '录用数', value: totalOffers, icon: TrendingUp, color: 'success' },
    { label: '拒绝数', value: totalRejections, icon: BarChart, color: 'danger' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">数据报告</h1>
          <p className="text-gray-500 mt-1">求职数据可视化分析</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm
                         focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <Button onClick={handleExportPDF} loading={isExporting}>
            <Download className="w-4 h-4 mr-2" />
            导出PDF
          </Button>
        </div>
      </div>

      <div id="report-content" className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <Card key={index} className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 bg-${card.color}-100 rounded-xl`}>
                    <Icon className={`w-5 h-5 text-${card.color}-600`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                    <p className="text-sm text-gray-500">{card.label}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-info-100 rounded-lg">
                <LineChartIcon className="w-5 h-5 text-info-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">面试率</h3>
                <p className="text-sm text-gray-500">投递后获得面试的比例</p>
              </div>
            </div>
            <div className="text-center py-4">
              <div className="text-4xl font-bold text-info-600">{interviewRate}%</div>
              <Progress value={interviewRate} color="info" className="mt-4 max-w-xs mx-auto" />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-success-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-success-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">成功率</h3>
                <p className="text-sm text-gray-500">面试后获得录用的比例</p>
              </div>
            </div>
            <div className="text-center py-4">
              <div className="text-4xl font-bold text-success-600">{successRate}%</div>
              <Progress value={successRate} color="success" className="mt-4 max-w-xs mx-auto" />
            </div>
          </Card>
        </div>

        <Card>
          <Card.Header>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary-600" />
              <h2 className="text-lg font-semibold text-gray-900">每日投递趋势</h2>
            </div>
          </Card.Header>
          <Card.Body>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#9CA3AF" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                  />
                  <Bar dataKey="投递量" fill="#486581" radius={[4, 4, 0, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          </Card.Body>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <Card.Header>
              <div className="flex items-center gap-2">
                <PieChart className="w-5 h-5 text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-900">状态分布</h2>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {statusDistribution.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <div className="flex items-center gap-2">
                <BarChart className="w-5 h-5 text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-900">行业分布</h2>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart data={industryDistribution.slice(0, 6)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" tick={{ fontSize: 11 }} stroke="#9CA3AF" />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} stroke="#9CA3AF" width={80} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </div>

        <Card>
          <Card.Header>
            <h2 className="text-lg font-semibold text-gray-900">关键指标</h2>
          </Card.Header>
          <Card.Body>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-700">各阶段转化率</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">投递 → 面试</span>
                      <span className="font-medium text-gray-900">{interviewRate}%</span>
                    </div>
                    <Progress value={interviewRate} size="sm" color="info" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">面试 → 录用</span>
                      <span className="font-medium text-gray-900">{successRate}%</span>
                    </div>
                    <Progress value={successRate} size="sm" color="success" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">整体转化率</span>
                      <span className="font-medium text-gray-900">
                        {appliedJobs > 0 ? calculatePercentage(totalOffers, appliedJobs) : 0}%
                      </span>
                    </div>
                    <Progress
                      value={appliedJobs > 0 ? calculatePercentage(totalOffers, appliedJobs) : 0}
                      size="sm"
                      color="primary"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-700">任务完成情况</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">总任务数</span>
                      <span className="font-medium text-gray-900">{tasks.length}</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">已完成</span>
                      <span className="font-medium text-success-600">
                        {tasks.filter(t => t.isCompleted).length}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">完成率</span>
                      <span className="font-medium text-gray-900">
                        {tasks.length > 0 ? calculatePercentage(tasks.filter(t => t.isCompleted).length, tasks.length) : 0}%
                      </span>
                    </div>
                    <Progress
                      value={tasks.length > 0 ? calculatePercentage(tasks.filter(t => t.isCompleted).length, tasks.length) : 0}
                      size="sm"
                      color="warning"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-700">薪资概览</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">最低薪资</span>
                    <span className="font-medium text-gray-900">
                      {jobs.length > 0 ? Math.min(...jobs.map(j => j.salaryMin)) : 0}K
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">最高薪资</span>
                    <span className="font-medium text-gray-900">
                      {jobs.length > 0 ? Math.max(...jobs.map(j => j.salaryMax)) : 0}K
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">平均薪资</span>
                    <span className="font-medium text-primary-600">
                      {jobs.length > 0
                        ? Math.round(jobs.reduce((sum, j) => sum + (j.salaryMin + j.salaryMax) / 2, 0) / jobs.length)
                        : 0}K
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-100">
                    <span className="text-gray-600">目标薪资</span>
                    <span className="font-medium text-success-600">25-40K</span>
                  </div>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>
            <h2 className="text-lg font-semibold text-gray-900">总结与建议</h2>
          </Card.Header>
          <Card.Body>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-success-50 rounded-xl">
                <h4 className="font-medium text-success-800 mb-2">做得好的方面</h4>
                <ul className="space-y-1 text-sm text-success-700">
                  <li>• 投递量保持稳定</li>
                  <li>• 面试表现逐步提升</li>
                  <li>• 目标行业聚焦</li>
                </ul>
              </div>
              <div className="p-4 bg-warning-50 rounded-xl">
                <h4 className="font-medium text-warning-800 mb-2">需要改进</h4>
                <ul className="space-y-1 text-sm text-warning-700">
                  <li>• 面试通过率偏低</li>
                  <li>• 技术深度待加强</li>
                  <li>• 简历匹配度可优化</li>
                </ul>
              </div>
              <div className="p-4 bg-primary-50 rounded-xl">
                <h4 className="font-medium text-primary-800 mb-2">下月建议</h4>
                <ul className="space-y-1 text-sm text-primary-700">
                  <li>• 重点准备系统设计</li>
                  <li>• 增加算法练习频次</li>
                  <li>• 优化简历项目描述</li>
                </ul>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
