import { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Calendar,
  Target,
  BookOpen,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Trash2,
  ChevronDown,
  Filter,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Input, TextArea, Select } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';
import { formatDate, isDatePast, isDateToday, getPriorityColor, getTodayStr } from '@/utils';
import { TASK_TYPE_LABELS, TASK_PRIORITY_LABELS } from '@/types';
import type { TaskType, TaskPriority } from '@/types';

const typeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'application', label: '投递任务' },
  { value: 'learning', label: '学习任务' },
];

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待完成' },
  { value: 'completed', label: '已完成' },
  { value: 'overdue', label: '已逾期' },
];

export function Tasks() {
  const { tasks, addTask, toggleTaskComplete, deleteTask } = useAppStore();
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    type: 'application' as TaskType,
    description: '',
    targetDate: getTodayStr(),
    priority: 'medium' as TaskPriority,
    applicationCount: 5,
    skillName: '',
  });

  const todayTasks = tasks.filter(t => isDateToday(t.targetDate));
  const completedToday = todayTasks.filter(t => t.isCompleted).length;
  const overdueTasks = tasks.filter(t => isDatePast(t.targetDate) && !t.isCompleted);

  const filteredTasks = tasks.filter(task => {
    const matchesType = typeFilter === 'all' || task.type === typeFilter;
    let matchesStatus = true;
    if (statusFilter === 'pending') {
      matchesStatus = !task.isCompleted;
    } else if (statusFilter === 'completed') {
      matchesStatus = task.isCompleted;
    } else if (statusFilter === 'overdue') {
      matchesStatus = isDatePast(task.targetDate) && !task.isCompleted;
    }
    return matchesType && matchesStatus;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
    return new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
  });

  const handleAddTask = () => {
    if (!newTask.title) return;

    addTask({
      title: newTask.title,
      type: newTask.type,
      description: newTask.description,
      targetDate: newTask.targetDate,
      priority: newTask.priority,
      applicationCount: newTask.type === 'application' ? newTask.applicationCount : undefined,
      skillName: newTask.type === 'learning' ? newTask.skillName : undefined,
    });

    setNewTask({
      title: '',
      type: 'application',
      description: '',
      targetDate: getTodayStr(),
      priority: 'medium',
      applicationCount: 5,
      skillName: '',
    });
    setIsAddModalOpen(false);
  };

  const getReminderLevelText = (level: number) => {
    switch (level) {
      case 0: return '正常';
      case 1: return '待处理';
      case 2: return '需关注';
      case 3: return '紧急';
      default: return '正常';
    }
  };

  const getReminderLevelColor = (level: number) => {
    switch (level) {
      case 0: return 'bg-gray-100 text-gray-600';
      case 1: return 'bg-info-100 text-info-700';
      case 2: return 'bg-warning-100 text-warning-700';
      case 3: return 'bg-danger-100 text-danger-700';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const TaskIcon = (type: TaskType) => {
    return type === 'application' ? Target : BookOpen;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">任务中心</h1>
          <p className="text-gray-500 mt-1">共 {tasks.length} 个任务</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          添加任务
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary-100 rounded-xl">
              <CheckSquare className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{tasks.length}</p>
              <p className="text-sm text-gray-500">总任务数</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-info-100 rounded-xl">
              <Clock className="w-5 h-5 text-info-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {tasks.filter(t => !t.isCompleted).length}
              </p>
              <p className="text-sm text-gray-500">待完成</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-success-100 rounded-xl">
              <CheckCircle2 className="w-5 h-5 text-success-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{completedToday}/{todayTasks.length}</p>
              <p className="text-sm text-gray-500">今日完成</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-danger-100 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-danger-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{overdueTasks.length}</p>
              <p className="text-sm text-gray-500">已逾期</p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">今日进度</h2>
            <span className="text-sm text-gray-500">
              {completedToday}/{todayTasks.length} 个任务已完成
            </span>
          </div>
        </Card.Header>
        <Card.Body>
          <Progress
            value={completedToday}
            max={todayTasks.length || 1}
            color="success"
            size="lg"
          />
        </Card.Body>
      </Card>

      <Card>
        <Card.Body className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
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
        </Card.Body>
      </Card>

      {sortedTasks.length > 0 ? (
        <div className="space-y-3">
          {sortedTasks.map((task) => {
            const isOverdue = isDatePast(task.targetDate) && !task.isCompleted;
            const isToday = isDateToday(task.targetDate);
            const Icon = TaskIcon(task.type);

            return (
              <Card key={task.id} className={task.isCompleted ? 'opacity-60' : ''}>
                <Card.Body className="py-4">
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => toggleTaskComplete(task.id)}
                      className="flex-shrink-0 mt-0.5"
                    >
                      {task.isCompleted ? (
                        <CheckCircle2 className="w-6 h-6 text-success-500" />
                      ) : (
                        <Circle className="w-6 h-6 text-gray-300 hover:text-primary-500 transition-colors" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className={`font-medium ${
                            task.isCompleted ? 'text-gray-400 line-through' : 'text-gray-900'
                          }`}>
                            {task.title}
                          </h3>
                          {task.description && (
                            <p className="text-sm text-gray-500 mt-1">{task.description}</p>
                          )}
                        </div>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="p-1.5 text-gray-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-colors flex-shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3 mt-3 flex-wrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          task.type === 'application' ? 'bg-info-100 text-info-700' : 'bg-success-100 text-success-700'
                        }`}>
                          <Icon className="w-3 h-3 inline mr-1" />
                          {TASK_TYPE_LABELS[task.type]}
                        </span>

                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                          {TASK_PRIORITY_LABELS[task.priority]}优先级
                        </span>

                        <span className={`flex items-center gap-1 text-xs ${
                          isOverdue ? 'text-danger-600' : isToday ? 'text-primary-600' : 'text-gray-500'
                        }`}>
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(task.targetDate)}
                          {isOverdue && ' (已逾期)'}
                          {isToday && ' (今天)'}
                        </span>

                        {isOverdue && (
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${getReminderLevelColor(task.reminderLevel)}`}>
                            提醒等级: {getReminderLevelText(task.reminderLevel)}
                          </span>
                        )}

                        {task.applicationCount && task.type === 'application' && (
                          <span className="text-xs text-gray-500">
                            目标 {task.applicationCount} 份
                          </span>
                        )}

                        {task.skillName && task.type === 'learning' && (
                          <span className="text-xs text-gray-500">
                            技能: {task.skillName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="暂无任务"
          description="添加你的第一个任务，开始追踪你的求职进度"
          action={
            <Button onClick={() => setIsAddModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              添加任务
            </Button>
          }
        />
      )}

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="添加新任务"
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="任务标题"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            placeholder="请输入任务标题"
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="任务类型"
              value={newTask.type}
              onChange={(e) => setNewTask({ ...newTask, type: e.target.value as TaskType })}
              options={typeOptions.filter(o => o.value !== 'all')}
            />
            <Select
              label="优先级"
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as TaskPriority })}
              options={[
                { value: 'low', label: '低' },
                { value: 'medium', label: '中' },
                { value: 'high', label: '高' },
              ]}
            />
          </div>

          <Input
            label="目标日期"
            type="date"
            value={newTask.targetDate}
            onChange={(e) => setNewTask({ ...newTask, targetDate: e.target.value })}
          />

          {newTask.type === 'application' && (
            <Input
              label="目标投递数量"
              type="number"
              value={newTask.applicationCount}
              onChange={(e) => setNewTask({ ...newTask, applicationCount: Number(e.target.value) })}
            />
          )}

          {newTask.type === 'learning' && (
            <Input
              label="学习技能"
              value={newTask.skillName}
              onChange={(e) => setNewTask({ ...newTask, skillName: e.target.value })}
              placeholder="例如：React、TypeScript"
            />
          )}

          <TextArea
            label="任务描述"
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            placeholder="添加任务描述..."
            rows={3}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAddTask}>
              添加任务
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
