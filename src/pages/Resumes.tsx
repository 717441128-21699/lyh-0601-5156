import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Upload,
  Plus,
  Search,
  Download,
  Trash2,
  Eye,
  FileCheck,
  AlertTriangle,
  X,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { useAppStore } from '@/store/useAppStore';
import { formatFileSize, formatRelativeDate, validateResumeFile } from '@/utils';

export function Resumes() {
  const navigate = useNavigate();
  const { resumes, addResume, deleteResume } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [newResumeName, setNewResumeName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredResumes = resumes.filter(r =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.fileName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateResumeFile(file);
    if (!validation.valid) {
      setUploadError(validation.error || '文件校验失败');
      return;
    }

    setUploadError(null);
    setIsUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    setTimeout(() => {
      clearInterval(interval);
      setUploadProgress(100);
      
      const reader = new FileReader();
      reader.onload = () => {
        addResume({
          name: newResumeName || file.name.replace(/\.[^/.]+$/, ''),
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
        });
        
        setTimeout(() => {
          setIsUploading(false);
          setIsUploadModalOpen(false);
          setUploadProgress(0);
          setNewResumeName('');
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        }, 500);
      };
      reader.readAsDataURL(file);
    }, 2000);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && fileInputRef.current) {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      fileInputRef.current.files = dataTransfer.files;
      
      const event = new Event('change', { bubbles: true });
      fileInputRef.current.dispatchEvent(event);
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return 'text-red-500';
    if (fileType.includes('word') || fileType.includes('document')) return 'text-blue-500';
    return 'text-gray-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">简历管理</h1>
          <p className="text-gray-500 mt-1">共 {resumes.length} 份简历</p>
        </div>
        <Button onClick={() => setIsUploadModalOpen(true)}>
          <Upload className="w-4 h-4 mr-2" />
          上传简历
        </Button>
      </div>

      <Card>
        <Card.Body className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索简历..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm
                         placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500
                         focus:border-transparent focus:bg-white transition-all"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <FileCheck className="w-4 h-4 text-success-500" />
            <span>支持 PDF、DOC、DOCX 格式，最大 10MB</span>
          </div>
        </Card.Body>
      </Card>

      {filteredResumes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResumes.map((resume) => (
            <Card key={resume.id} hover onClick={() => navigate(`/resumes/${resume.id}`)}>
              <Card.Body className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl bg-gray-50 ${getFileIcon(resume.fileType)}`}>
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{resume.name}</h3>
                      <p className="text-xs text-gray-500">{resume.fileName}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    {formatFileSize(resume.fileSize)}
                  </span>
                  <span className="text-gray-500">
                    {formatRelativeDate(resume.uploadedAt)}
                  </span>
                </div>

                {resume.isParsed && resume.parsedData ? (
                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">匹配评分</span>
                      <Badge variant="success">已解析</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <Progress value={75} max={100} size="sm" color="primary" />
                      </div>
                      <span className="text-sm font-semibold text-primary-600">75%</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      技能: {resume.parsedData.skills?.slice(0, 3).join('、')}...
                    </p>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-gray-100">
                    <Badge variant="warning" size="sm">
                      待解析
                    </Badge>
                    <p className="text-xs text-gray-500 mt-2">
                      点击查看详情并进行智能解析
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-1">
                    <button
                      className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="预览"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      className="p-1.5 text-gray-400 hover:text-success-600 hover:bg-success-50 rounded-lg transition-colors"
                      title="下载"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('确定删除这份简历吗？')) {
                        deleteResume(resume.id);
                      }
                    }}
                    className="p-1.5 text-gray-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-colors"
                    title="删除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="file"
          title="暂无简历"
          description="上传你的简历，开始智能解析和匹配分析"
          action={
            <Button onClick={() => setIsUploadModalOpen(true)}>
              <Upload className="w-4 h-4 mr-2" />
              上传简历
            </Button>
          }
        />
      )}

      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => {
          setIsUploadModalOpen(false);
          setUploadError(null);
          setUploadProgress(0);
          setIsUploading(false);
        }}
        title="上传简历"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              简历名称
            </label>
            <input
              type="text"
              value={newResumeName}
              onChange={(e) => setNewResumeName(e.target.value)}
              placeholder="例如：前端开发-通用版"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm
                         placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              uploadError
                ? 'border-danger-300 bg-danger-50'
                : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileSelect}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={isUploading}
            />
            
            {isUploading ? (
              <div className="space-y-3">
                <div className="w-12 h-12 mx-auto bg-primary-100 rounded-full flex items-center justify-center">
                  <Upload className="w-6 h-6 text-primary-600 animate-bounce" />
                </div>
                <p className="text-sm font-medium text-gray-700">正在上传...</p>
                <Progress value={uploadProgress} max={100} color="primary" className="max-w-xs mx-auto" />
              </div>
            ) : uploadError ? (
              <div className="space-y-2">
                <div className="w-12 h-12 mx-auto bg-danger-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-danger-600" />
                </div>
                <p className="text-sm font-medium text-danger-700">上传失败</p>
                <p className="text-xs text-danger-600">{uploadError}</p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-12 h-12 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                  <Upload className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-700">
                  点击或拖拽文件到此处上传
                </p>
                <p className="text-xs text-gray-500">
                  支持 PDF、DOC、DOCX 格式，最大 10MB
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setIsUploadModalOpen(false);
                setUploadError(null);
                setUploadProgress(0);
                setIsUploading(false);
              }}
            >
              取消
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
