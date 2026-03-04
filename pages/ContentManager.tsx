import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  FileText,
  Plus,
  Search,
  X,
  CheckCircle2,
  AlertCircle,
  Eye,
  Edit3,
  Clock,
  Send,
  Users,
  Tag,
  Calendar,
  Globe,
  Settings,
  Archive,
  Trash2,
  RotateCcw,
  MessageSquare,
  ChevronDown,
  ExternalLink,
  Save,
  Upload,
  Link2,
  Filter,
  MoreVertical,
  BookOpen,
  PenTool,
  CheckCheck,
  XCircle,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import {
  mockContentService,
  ContentStatus,
  ContentSubmission,
  ContentWorkspace,
  ContentType,
  ContentAuthor,
  CMSSettings,
  CMSPlatform,
} from '../services/mockContentService';
import { UserRole } from '../types';

interface ContentManagerProps {
  userRole: UserRole;
  userId: number;
}

type ViewTab = 'all' | 'my-content' | 'drafts' | 'review-queue' | 'in-review' | 'approved' | 'published' | 'archived';
type ModalView = 'detail' | 'editor' | 'cms-settings' | null;

const CONTENT_TYPES: { value: ContentType; label: string; icon: React.ReactNode }[] = [
  { value: 'case-study', label: 'Case Study', icon: <BookOpen size={14} /> },
  { value: 'research', label: 'Research', icon: <Search size={14} /> },
  { value: 'publication', label: 'Publication', icon: <FileText size={14} /> },
  { value: 'whitepaper', label: 'Whitepaper', icon: <FileText size={14} /> },
  { value: 'article', label: 'Article', icon: <PenTool size={14} /> },
  { value: 'blog', label: 'Blog Post', icon: <Edit3 size={14} /> },
];

const CATEGORIES = ['Technology', 'HR', 'Leadership', 'Workplace', 'Strategy', 'Research', 'General'];

const CMS_PLATFORMS: { value: CMSPlatform; label: string }[] = [
  { value: 'wordpress', label: 'WordPress' },
  { value: 'contentful', label: 'Contentful' },
  { value: 'strapi', label: 'Strapi' },
  { value: 'sanity', label: 'Sanity' },
  { value: 'custom', label: 'Custom API' },
];

export const ContentManager: React.FC<ContentManagerProps> = ({ userRole, userId }) => {
  const isAdmin = userRole === UserRole.ADMIN;
  const isHR = userRole === UserRole.HR;
  const isContentManager = isAdmin || isHR;

  const [workspace, setWorkspace] = useState<ContentWorkspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ViewTab>('my-content');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<ContentType | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [selectedContent, setSelectedContent] = useState<ContentSubmission | null>(null);
  const [modalView, setModalView] = useState<ModalView>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Editor state
  const [editorData, setEditorData] = useState<Partial<ContentSubmission>>({});
  const [selectedCoAuthors, setSelectedCoAuthors] = useState<ContentAuthor[]>([]);
  const [newComment, setNewComment] = useState('');
  const [reviewComments, setReviewComments] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [saving, setSaving] = useState(false);

  // CMS Settings state
  const [cmsSettings, setCmsSettings] = useState<Partial<CMSSettings>>({});

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  };

  const loadWorkspace = useCallback(async () => {
    try {
      const data = await mockContentService.getWorkspace(userId, userRole);
      setWorkspace(data);
      if (data.cmsSettings) {
        setCmsSettings(data.cmsSettings);
      }
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load content workspace', 'error');
    } finally {
      setLoading(false);
    }
  }, [userId, userRole]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const getStatusConfig = (status: ContentStatus) => {
    const configs: Record<ContentStatus, { color: string; icon: React.ReactNode; label: string }> = {
      DRAFT: { color: 'bg-slate-100 text-slate-700 border-slate-200', icon: <Edit3 size={12} />, label: 'Draft' },
      SUBMITTED: { color: 'bg-amber-50 text-amber-700 border-amber-200', icon: <Send size={12} />, label: 'Submitted' },
      IN_REVIEW: { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: <Eye size={12} />, label: 'In Review' },
      CHANGES_REQUESTED: { color: 'bg-orange-50 text-orange-700 border-orange-200', icon: <AlertTriangle size={12} />, label: 'Changes Requested' },
      APPROVED: { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: <CheckCircle2 size={12} />, label: 'Approved' },
      PUBLISHED: { color: 'bg-green-50 text-green-700 border-green-200', icon: <Globe size={12} />, label: 'Published' },
      REJECTED: { color: 'bg-rose-50 text-rose-700 border-rose-200', icon: <XCircle size={12} />, label: 'Rejected' },
      ARCHIVED: { color: 'bg-gray-100 text-gray-600 border-gray-200', icon: <Archive size={12} />, label: 'Archived' },
    };
    return configs[status];
  };

  const getFilteredContent = useMemo(() => {
    if (!workspace) return [];

    let contents: ContentSubmission[] = [];
    const allContent = [
      ...workspace.submissions,
      ...workspace.drafts,
      ...workspace.approvalQueue,
      ...workspace.inReview,
      ...workspace.publishedContent,
      ...workspace.archivedContent,
    ];

    // Remove duplicates
    const uniqueContent = Array.from(new Map(allContent.map((c) => [c.id, c])).values());

    switch (activeTab) {
      case 'all':
        contents = uniqueContent;
        break;
      case 'my-content':
        contents = uniqueContent.filter(
          (c) => c.author.id === userId || c.coAuthors.some((ca) => ca.id === userId)
        );
        break;
      case 'drafts':
        contents = uniqueContent.filter((c) => c.status === 'DRAFT');
        break;
      case 'review-queue':
        contents = workspace.approvalQueue;
        break;
      case 'in-review':
        contents = uniqueContent.filter((c) => c.status === 'IN_REVIEW' || c.status === 'CHANGES_REQUESTED');
        break;
      case 'approved':
        contents = uniqueContent.filter((c) => c.status === 'APPROVED');
        break;
      case 'published':
        contents = workspace.publishedContent;
        break;
      case 'archived':
        contents = workspace.archivedContent;
        break;
    }

    // Apply search filter
    if (searchTerm) {
      const query = searchTerm.toLowerCase();
      contents = contents.filter(
        (c) =>
          c.title.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query) ||
          c.author.name.toLowerCase().includes(query) ||
          c.tags.some((t) => t.toLowerCase().includes(query))
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      contents = contents.filter((c) => c.type === filterType);
    }

    // Apply category filter
    if (filterCategory !== 'all') {
      contents = contents.filter((c) => c.category === filterCategory);
    }

    return contents.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [workspace, activeTab, searchTerm, filterType, filterCategory, userId]);

  const openEditor = (content?: ContentSubmission) => {
    if (content) {
      setEditorData({ ...content });
      setSelectedCoAuthors(content.coAuthors || []);
      setSelectedContent(content);
    } else {
      setEditorData({
        title: '',
        type: 'article',
        description: '',
        excerpt: '',
        content: '',
        tags: [],
        category: 'General',
      });
      setSelectedCoAuthors([]);
      setSelectedContent(null);
    }
    setModalView('editor');
  };

  const openDetail = (content: ContentSubmission) => {
    setSelectedContent(content);
    setReviewComments('');
    setNewComment('');
    setScheduledDate('');
    setModalView('detail');
  };

  const closeModal = () => {
    setModalView(null);
    setSelectedContent(null);
    setEditorData({});
    setSelectedCoAuthors([]);
    setReviewComments('');
    setNewComment('');
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      if (selectedContent) {
        await mockContentService.saveDraft(selectedContent.id, {
          ...editorData,
          coAuthors: selectedCoAuthors,
        });
        pushToast('Draft saved successfully', 'success');
      } else {
        const newContent = await mockContentService.createDraft(userId, {
          ...editorData,
          coAuthors: selectedCoAuthors,
        });
        setSelectedContent(newContent);
        pushToast('Draft created successfully', 'success');
      }
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save draft', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForReview = async () => {
    if (!selectedContent && !editorData.title) {
      pushToast('Please save the draft first', 'error');
      return;
    }

    setSaving(true);
    try {
      let contentId = selectedContent?.id;

      if (!contentId) {
        const newContent = await mockContentService.createDraft(userId, {
          ...editorData,
          coAuthors: selectedCoAuthors,
        });
        contentId = newContent.id;
      } else {
        await mockContentService.saveDraft(contentId, {
          ...editorData,
          coAuthors: selectedCoAuthors,
        });
      }

      await mockContentService.submitForReview(contentId);
      pushToast('Content submitted for review', 'success');
      closeModal();
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to submit for review', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedContent) return;
    try {
      await mockContentService.approveContent(selectedContent.id, userId);
      pushToast('Content approved', 'success');
      closeModal();
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to approve', 'error');
    }
  };

  const handleRequestChanges = async () => {
    if (!selectedContent || !reviewComments.trim()) {
      pushToast('Please provide feedback comments', 'error');
      return;
    }
    try {
      await mockContentService.requestChanges(selectedContent.id, userId, reviewComments);
      pushToast('Changes requested', 'info');
      closeModal();
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to request changes', 'error');
    }
  };

  const handleReject = async () => {
    if (!selectedContent || !reviewComments.trim()) {
      pushToast('Please provide rejection reason', 'error');
      return;
    }
    try {
      await mockContentService.rejectContent(selectedContent.id, userId, reviewComments);
      pushToast('Content rejected', 'info');
      closeModal();
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to reject', 'error');
    }
  };

  const handlePublish = async () => {
    if (!selectedContent) return;
    try {
      await mockContentService.publishContent(selectedContent.id);
      pushToast('Content published successfully', 'success');
      closeModal();
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to publish', 'error');
    }
  };

  const handleSchedulePublish = async () => {
    if (!selectedContent || !scheduledDate) {
      pushToast('Please select a publish date', 'error');
      return;
    }
    try {
      await mockContentService.schedulePublish(selectedContent.id, scheduledDate);
      pushToast('Publication scheduled', 'success');
      closeModal();
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to schedule', 'error');
    }
  };

  const handleUnpublish = async () => {
    if (!selectedContent) return;
    try {
      await mockContentService.unpublishContent(selectedContent.id);
      pushToast('Content unpublished', 'info');
      closeModal();
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to unpublish', 'error');
    }
  };

  const handleArchive = async () => {
    if (!selectedContent) return;
    try {
      await mockContentService.archiveContent(selectedContent.id);
      pushToast('Content archived', 'info');
      closeModal();
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to archive', 'error');
    }
  };

  const handleDelete = async () => {
    if (!selectedContent) return;
    if (!confirm('Are you sure you want to delete this content? This action cannot be undone.')) return;
    try {
      await mockContentService.deleteContent(selectedContent.id);
      pushToast('Content deleted', 'info');
      closeModal();
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to delete', 'error');
    }
  };

  const handleSyncToCMS = async () => {
    if (!selectedContent) return;
    try {
      await mockContentService.syncToCMS(selectedContent.id);
      pushToast('Content synced to CMS', 'success');
      await loadWorkspace();
      const updated = await mockContentService.getContentById(selectedContent.id);
      if (updated) setSelectedContent(updated);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to sync to CMS', 'error');
    }
  };

  const handleAddComment = async () => {
    if (!selectedContent || !newComment.trim()) return;
    try {
      await mockContentService.addComment(selectedContent.id, userId, newComment);
      setNewComment('');
      const updated = await mockContentService.getContentById(selectedContent.id);
      if (updated) setSelectedContent(updated);
      pushToast('Comment added', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to add comment', 'error');
    }
  };

  const handleSaveCMSSettings = async () => {
    try {
      await mockContentService.updateCMSSettings(cmsSettings);
      pushToast('CMS settings saved', 'success');
      await loadWorkspace();
      setModalView(null);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save settings', 'error');
    }
  };

  const toggleCoAuthor = (author: ContentAuthor) => {
    if (author.id === userId) return; // Can't add self as co-author
    setSelectedCoAuthors((prev) =>
      prev.find((a) => a.id === author.id)
        ? prev.filter((a) => a.id !== author.id)
        : [...prev, author]
    );
  };

  const handleTagInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
      e.preventDefault();
      const newTag = e.currentTarget.value.trim().toLowerCase();
      if (!editorData.tags?.includes(newTag)) {
        setEditorData((prev) => ({ ...prev, tags: [...(prev.tags || []), newTag] }));
      }
      e.currentTarget.value = '';
    }
  };

  const removeTag = (tag: string) => {
    setEditorData((prev) => ({ ...prev, tags: prev.tags?.filter((t) => t !== tag) }));
  };

  if (loading) return <WorkspaceLoading />;

  const tabs: { key: ViewTab; label: string; count?: number; managerOnly?: boolean }[] = [
    { key: 'my-content', label: 'My Content' },
    { key: 'drafts', label: 'Drafts', count: workspace?.stats.drafts },
    { key: 'review-queue', label: 'Review Queue', count: workspace?.stats.pendingReview, managerOnly: true },
    { key: 'in-review', label: 'In Review', count: workspace?.stats.inReview },
    { key: 'approved', label: 'Approved', count: workspace?.stats.approved },
    { key: 'published', label: 'Published', count: workspace?.stats.published },
    { key: 'archived', label: 'Archived' },
  ];

  return (
    <div className="space-y-4">
      <ToastStack toasts={toasts} />

      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#1e3c72] via-[#2a5298] to-[#3b6ba6] p-8 text-white shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-200">Content & Learning</p>
            <h1 className="mt-2 text-3xl font-bold">Content Manager</h1>
            <p className="mt-2 max-w-lg text-sm text-slate-200">
              Create, collaborate, and publish case studies, research, and publications
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isContentManager && (
              <button
                onClick={() => setModalView('cms-settings')}
                className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <Settings size={16} />
                CMS Settings
              </button>
            )}
            <button
              onClick={() => openEditor()}
              className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#1e3c72] shadow-lg transition-colors hover:bg-slate-50"
            >
              <Plus size={16} />
              New Content
            </button>
          </div>
        </div>
        <FileText size={120} className="absolute -bottom-6 -right-6 opacity-10" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        {[
          { label: 'Drafts', value: workspace?.stats.drafts, color: 'text-slate-600' },
          { label: 'Pending Review', value: workspace?.stats.pendingReview, color: 'text-amber-600' },
          { label: 'In Review', value: workspace?.stats.inReview, color: 'text-blue-600' },
          { label: 'Changes Requested', value: workspace?.stats.changesRequested, color: 'text-orange-600' },
          { label: 'Approved', value: workspace?.stats.approved, color: 'text-emerald-600' },
          { label: 'Published', value: workspace?.stats.published, color: 'text-green-600' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-slate-100 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">{stat.label}</p>
            <p className={`mt-1 text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs and Filters */}
      <div className="rounded-lg border border-slate-100 bg-white p-4">
        <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
          {tabs
            .filter((tab) => !tab.managerOnly || isContentManager)
            .map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  activeTab === tab.key
                    ? 'bg-[#1e3c72] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
        </div>

        {/* Search and Filters */}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <Search size={16} className="text-slate-400" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title, author, or tags..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={14} className="text-slate-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as ContentType | 'all')}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
            >
              <option value="all">All Types</option>
              {CONTENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Content List */}
        <div className="space-y-3">
          {getFilteredContent.length === 0 ? (
            <div className="py-12 text-center">
              <FileText size={48} className="mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500">No content found</p>
              <button
                onClick={() => openEditor()}
                className="mt-4 text-sm font-semibold text-[#1e3c72] hover:underline"
              >
                Create your first content
              </button>
            </div>
          ) : (
            getFilteredContent.map((content) => {
              const statusConfig = getStatusConfig(content.status);
              return (
                <div
                  key={content.id}
                  className="group rounded-lg border border-slate-200 bg-slate-50 p-4 transition-all hover:border-slate-300 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => openDetail(content)}
                          className="text-left font-semibold text-slate-900 hover:text-[#1e3c72] hover:underline"
                        >
                          {content.title}
                        </button>
                        <span
                          className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${statusConfig.color}`}
                        >
                          {statusConfig.icon}
                          {statusConfig.label}
                        </span>
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                          {CONTENT_TYPES.find((t) => t.value === content.type)?.label || content.type}
                        </span>
                      </div>
                      <p className="mb-3 line-clamp-2 text-sm text-slate-500">{content.description}</p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Users size={12} />
                          {content.author.name}
                          {content.coAuthors.length > 0 && (
                            <span className="text-slate-400">
                              {' '}
                              + {content.coAuthors.length} co-author{content.coAuthors.length > 1 ? 's' : ''}
                            </span>
                          )}
                        </span>
                        <span className="flex items-center gap-1">
                          <Tag size={12} />
                          {content.category}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          Updated {new Date(content.updatedAt).toLocaleDateString()}
                        </span>
                        {content.cmsIntegration?.syncStatus === 'synced' && (
                          <span className="flex items-center gap-1 text-green-600">
                            <Globe size={12} />
                            Synced to CMS
                          </span>
                        )}
                      </div>
                      {content.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {content.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600"
                            >
                              #{tag}
                            </span>
                          ))}
                          {content.tags.length > 4 && (
                            <span className="text-xs text-slate-400">+{content.tags.length - 4} more</span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {(content.status === 'DRAFT' || content.status === 'CHANGES_REQUESTED') && (
                        <button
                          onClick={() => openEditor(content)}
                          className="rounded-lg bg-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-300"
                          title="Edit"
                        >
                          <Edit3 size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => openDetail(content)}
                        className="rounded-lg bg-[#1e3c72] p-2 text-white transition-colors hover:bg-[#2a5298]"
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {modalView === 'detail' && selectedContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white">
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-200 bg-white p-6">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span
                    className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${getStatusConfig(selectedContent.status).color}`}
                  >
                    {getStatusConfig(selectedContent.status).icon}
                    {getStatusConfig(selectedContent.status).label}
                  </span>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {CONTENT_TYPES.find((t) => t.value === selectedContent.type)?.label}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">{selectedContent.title}</h2>
              </div>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              <div className="grid gap-6 lg:grid-cols-3">
                {/* Main Content */}
                <div className="space-y-6 lg:col-span-2">
                  {selectedContent.featuredImage && (
                    <img
                      src={selectedContent.featuredImage}
                      alt={selectedContent.title}
                      className="h-48 w-full rounded-lg object-cover"
                    />
                  )}

                  <div>
                    <h3 className="mb-2 text-sm font-semibold text-slate-500">Description</h3>
                    <p className="text-slate-700">{selectedContent.description}</p>
                  </div>

                  <div>
                    <h3 className="mb-2 text-sm font-semibold text-slate-500">Excerpt</h3>
                    <p className="text-sm text-slate-600">{selectedContent.excerpt}</p>
                  </div>

                  <div>
                    <h3 className="mb-2 text-sm font-semibold text-slate-500">Content Preview</h3>
                    <div className="prose prose-sm max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700">
                        {selectedContent.content}
                      </pre>
                    </div>
                  </div>

                  {/* Comments Section */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-500">
                      <MessageSquare size={14} />
                      Review Comments ({selectedContent.comments.length})
                    </h3>
                    <div className="space-y-3">
                      {selectedContent.comments.map((comment) => (
                        <div
                          key={comment.id}
                          className={`rounded-lg border p-3 ${
                            comment.resolved ? 'border-green-200 bg-green-50' : 'border-slate-200 bg-slate-50'
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm font-semibold text-slate-700">{comment.author.name}</span>
                            <div className="flex items-center gap-2">
                              {comment.resolved && (
                                <span className="flex items-center gap-1 text-xs text-green-600">
                                  <CheckCheck size={12} /> Resolved
                                </span>
                              )}
                              <span className="text-xs text-slate-400">
                                {new Date(comment.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-slate-600">{comment.message}</p>
                          {comment.section && (
                            <span className="mt-2 inline-block rounded bg-slate-200 px-2 py-0.5 text-xs text-slate-600">
                              Section: {comment.section}
                            </span>
                          )}
                        </div>
                      ))}

                      {isContentManager && (
                        <div className="flex gap-2">
                          <input
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Add a review comment..."
                            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                          />
                          <button
                            onClick={handleAddComment}
                            disabled={!newComment.trim()}
                            className="rounded-lg bg-[#1e3c72] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                          >
                            Add
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Rejection/Change Request Feedback */}
                  {selectedContent.reviewComments && (
                    <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
                      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-orange-700">
                        <AlertTriangle size={14} />
                        Reviewer Feedback
                      </h3>
                      <p className="text-sm text-orange-600">{selectedContent.reviewComments}</p>
                      {selectedContent.reviewedBy && (
                        <p className="mt-2 text-xs text-orange-500">
                          By {selectedContent.reviewedBy.name} on{' '}
                          {new Date(selectedContent.reviewedAt || '').toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  {/* Metadata */}
                  <div className="rounded-lg border border-slate-200 p-4">
                    <h3 className="mb-3 text-sm font-semibold text-slate-700">Details</h3>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-400">Author</p>
                        <p className="font-medium text-slate-700">{selectedContent.author.name}</p>
                        <p className="text-xs text-slate-500">{selectedContent.author.department}</p>
                      </div>
                      {selectedContent.coAuthors.length > 0 && (
                        <div>
                          <p className="text-xs text-slate-400">Co-Authors</p>
                          <div className="flex flex-wrap gap-1">
                            {selectedContent.coAuthors.map((ca) => (
                              <span
                                key={ca.id}
                                className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                              >
                                {ca.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <p className="text-xs text-slate-400">Category</p>
                        <p className="font-medium text-slate-700">{selectedContent.category}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Tags</p>
                        <div className="flex flex-wrap gap-1">
                          {selectedContent.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Created</p>
                        <p className="text-slate-700">
                          {new Date(selectedContent.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Last Updated</p>
                        <p className="text-slate-700">
                          {new Date(selectedContent.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                      {selectedContent.publishedAt && (
                        <div>
                          <p className="text-xs text-slate-400">Published</p>
                          <p className="text-green-600">
                            {new Date(selectedContent.publishedAt).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      {selectedContent.scheduledPublishAt && (
                        <div>
                          <p className="text-xs text-slate-400">Scheduled Publish</p>
                          <p className="text-amber-600">
                            {new Date(selectedContent.scheduledPublishAt).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CMS Integration Status */}
                  {selectedContent.cmsIntegration && (
                    <div className="rounded-lg border border-slate-200 p-4">
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Globe size={14} />
                        CMS Integration
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Platform</span>
                          <span className="font-medium capitalize">
                            {selectedContent.cmsIntegration.platform}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Status</span>
                          <span
                            className={`flex items-center gap-1 font-medium ${
                              selectedContent.cmsIntegration.syncStatus === 'synced'
                                ? 'text-green-600'
                                : selectedContent.cmsIntegration.syncStatus === 'failed'
                                  ? 'text-rose-600'
                                  : 'text-amber-600'
                            }`}
                          >
                            {selectedContent.cmsIntegration.syncStatus === 'synced' && (
                              <CheckCircle2 size={12} />
                            )}
                            {selectedContent.cmsIntegration.syncStatus === 'failed' && <XCircle size={12} />}
                            {selectedContent.cmsIntegration.syncStatus === 'pending' && <Clock size={12} />}
                            {selectedContent.cmsIntegration.syncStatus}
                          </span>
                        </div>
                        {selectedContent.cmsIntegration.syncedAt && (
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">Last Sync</span>
                            <span>
                              {new Date(selectedContent.cmsIntegration.syncedAt).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        {isContentManager && selectedContent.status === 'PUBLISHED' && (
                          <button
                            onClick={handleSyncToCMS}
                            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                          >
                            <RefreshCw size={14} />
                            Re-sync to CMS
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* SEO Meta */}
                  {selectedContent.seoMeta && (
                    <div className="rounded-lg border border-slate-200 p-4">
                      <h3 className="mb-3 text-sm font-semibold text-slate-700">SEO Metadata</h3>
                      <div className="space-y-2 text-sm">
                        <div>
                          <p className="text-xs text-slate-400">Meta Title</p>
                          <p className="text-slate-700">{selectedContent.seoMeta.metaTitle}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Meta Description</p>
                          <p className="text-slate-600">{selectedContent.seoMeta.metaDescription}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="space-y-2">
                    {/* Edit button for drafts/changes requested */}
                    {(selectedContent.status === 'DRAFT' ||
                      selectedContent.status === 'CHANGES_REQUESTED') && (
                      <button
                        onClick={() => {
                          closeModal();
                          openEditor(selectedContent);
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1e3c72] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a5298]"
                      >
                        <Edit3 size={16} />
                        Edit Content
                      </button>
                    )}

                    {/* Submit for review */}
                    {selectedContent.status === 'DRAFT' && (
                      <button
                        onClick={async () => {
                          await mockContentService.submitForReview(selectedContent.id);
                          pushToast('Submitted for review', 'success');
                          closeModal();
                          await loadWorkspace();
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#1e3c72] px-4 py-2 text-sm font-semibold text-[#1e3c72] hover:bg-slate-50"
                      >
                        <Send size={16} />
                        Submit for Review
                      </button>
                    )}

                    {/* Content Manager Actions */}
                    {isContentManager && (
                      <>
                        {/* Review actions */}
                        {(selectedContent.status === 'SUBMITTED' ||
                          selectedContent.status === 'IN_REVIEW') && (
                          <div className="space-y-2">
                            <textarea
                              value={reviewComments}
                              onChange={(e) => setReviewComments(e.target.value)}
                              placeholder="Review feedback (required for changes/rejection)..."
                              className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-[#1e3c72]"
                              rows={3}
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                onClick={handleApprove}
                                className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                              >
                                <CheckCircle2 size={16} />
                                Approve
                              </button>
                              <button
                                onClick={handleRequestChanges}
                                className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                              >
                                <RotateCcw size={16} />
                                Request Changes
                              </button>
                            </div>
                            <button
                              onClick={handleReject}
                              className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                            >
                              <XCircle size={16} />
                              Reject
                            </button>
                          </div>
                        )}

                        {/* Publish actions */}
                        {selectedContent.status === 'APPROVED' && (
                          <div className="space-y-2">
                            <button
                              onClick={handlePublish}
                              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                            >
                              <Globe size={16} />
                              Publish Now
                            </button>
                            <div className="flex gap-2">
                              <input
                                type="datetime-local"
                                value={scheduledDate}
                                onChange={(e) => setScheduledDate(e.target.value)}
                                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
                              />
                              <button
                                onClick={handleSchedulePublish}
                                className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600"
                              >
                                <Calendar size={16} />
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Unpublish */}
                        {selectedContent.status === 'PUBLISHED' && (
                          <button
                            onClick={handleUnpublish}
                            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            <XCircle size={16} />
                            Unpublish
                          </button>
                        )}

                        {/* Archive & Delete */}
                        {selectedContent.status !== 'ARCHIVED' && (
                          <button
                            onClick={handleArchive}
                            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            <Archive size={16} />
                            Archive
                          </button>
                        )}
                        <button
                          onClick={handleDelete}
                          className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Editor Modal */}
      {modalView === 'editor' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white p-4">
              <h2 className="text-lg font-bold text-slate-900">
                {selectedContent ? 'Edit Content' : 'Create New Content'}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveDraft}
                  disabled={saving || !editorData.title?.trim()}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  <Save size={16} />
                  {saving ? 'Saving...' : 'Save Draft'}
                </button>
                <button
                  onClick={handleSubmitForReview}
                  disabled={saving || !editorData.title?.trim() || !editorData.content?.trim()}
                  className="flex items-center gap-2 rounded-lg bg-[#1e3c72] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a5298] disabled:opacity-50"
                >
                  <Send size={16} />
                  Submit for Review
                </button>
                <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="grid gap-6 p-6 lg:grid-cols-3">
              {/* Main Editor */}
              <div className="space-y-4 lg:col-span-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">Title *</label>
                  <input
                    value={editorData.title || ''}
                    onChange={(e) => setEditorData((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter content title..."
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-lg font-semibold outline-none focus:border-[#1e3c72]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">Description</label>
                  <textarea
                    value={editorData.description || ''}
                    onChange={(e) => setEditorData((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief description of the content..."
                    rows={2}
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#1e3c72]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">Excerpt</label>
                  <textarea
                    value={editorData.excerpt || ''}
                    onChange={(e) => setEditorData((prev) => ({ ...prev, excerpt: e.target.value }))}
                    placeholder="Short excerpt for previews..."
                    rows={2}
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#1e3c72]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">Content *</label>
                  <textarea
                    value={editorData.content || ''}
                    onChange={(e) => setEditorData((prev) => ({ ...prev, content: e.target.value }))}
                    placeholder="Write your content here... (Markdown supported)"
                    rows={16}
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 font-mono text-sm outline-none focus:border-[#1e3c72]"
                  />
                  <p className="mt-1 text-xs text-slate-400">Supports Markdown formatting</p>
                </div>

                {/* SEO Section */}
                <div className="rounded-lg border border-slate-200 p-4">
                  <h3 className="mb-3 text-sm font-semibold text-slate-700">SEO Metadata</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-500">Meta Title</label>
                      <input
                        value={editorData.seoMeta?.metaTitle || ''}
                        onChange={(e) =>
                          setEditorData((prev) => ({
                            ...prev,
                            seoMeta: { ...prev.seoMeta!, metaTitle: e.target.value },
                          }))
                        }
                        placeholder="SEO title (60 characters max)"
                        maxLength={60}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-500">
                        Meta Description
                      </label>
                      <textarea
                        value={editorData.seoMeta?.metaDescription || ''}
                        onChange={(e) =>
                          setEditorData((prev) => ({
                            ...prev,
                            seoMeta: { ...prev.seoMeta!, metaDescription: e.target.value },
                          }))
                        }
                        placeholder="SEO description (160 characters max)"
                        maxLength={160}
                        rows={2}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">Content Type</label>
                  <select
                    value={editorData.type || 'article'}
                    onChange={(e) =>
                      setEditorData((prev) => ({ ...prev, type: e.target.value as ContentType }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                  >
                    {CONTENT_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">Category</label>
                  <select
                    value={editorData.category || 'General'}
                    onChange={(e) => setEditorData((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">Featured Image URL</label>
                  <input
                    value={editorData.featuredImage || ''}
                    onChange={(e) => setEditorData((prev) => ({ ...prev, featuredImage: e.target.value }))}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                  />
                  {editorData.featuredImage && (
                    <img
                      src={editorData.featuredImage}
                      alt="Preview"
                      className="mt-2 h-32 w-full rounded-lg object-cover"
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">Tags</label>
                  <input
                    onKeyDown={handleTagInput}
                    placeholder="Type and press Enter to add tags..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                  />
                  <div className="mt-2 flex flex-wrap gap-1">
                    {editorData.tags?.map((tag) => (
                      <span
                        key={tag}
                        className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600"
                      >
                        #{tag}
                        <button onClick={() => removeTag(tag)} className="hover:text-rose-600">
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Co-Authors */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Co-Authors
                  </label>
                  <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2">
                    {workspace?.availableAuthors
                      .filter((a) => a.id !== userId)
                      .map((author) => {
                        const isSelected = selectedCoAuthors.some((ca) => ca.id === author.id);
                        return (
                          <button
                            key={author.id}
                            onClick={() => toggleCoAuthor(author)}
                            className={`flex w-full items-center gap-2 rounded-lg p-2 text-left transition-colors ${
                              isSelected ? 'bg-[#1e3c72] text-white' : 'hover:bg-slate-50'
                            }`}
                          >
                            <img
                              src={author.avatar}
                              alt={author.name}
                              className="h-8 w-8 rounded-full object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">{author.name}</p>
                              <p
                                className={`truncate text-xs ${isSelected ? 'text-white/70' : 'text-slate-500'}`}
                              >
                                {author.department}
                              </p>
                            </div>
                            {isSelected && <CheckCircle2 size={16} />}
                          </button>
                        );
                      })}
                  </div>
                  {selectedCoAuthors.length > 0 && (
                    <p className="mt-2 text-xs text-slate-500">
                      {selectedCoAuthors.length} co-author{selectedCoAuthors.length > 1 ? 's' : ''} selected
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CMS Settings Modal */}
      {modalView === 'cms-settings' && isContentManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-[#1e3c72] p-2 text-white">
                  <Globe size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">CMS Integration Settings</h2>
                  <p className="text-sm text-slate-500">Configure website content sync</p>
                </div>
              </div>
              <button onClick={() => setModalView(null)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">CMS Platform</label>
                <select
                  value={cmsSettings.platform || 'wordpress'}
                  onChange={(e) =>
                    setCmsSettings((prev) => ({ ...prev, platform: e.target.value as CMSPlatform }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                >
                  {CMS_PLATFORMS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">API Endpoint</label>
                <input
                  value={cmsSettings.apiEndpoint || ''}
                  onChange={(e) => setCmsSettings((prev) => ({ ...prev, apiEndpoint: e.target.value }))}
                  placeholder="https://your-cms.com/api"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">API Key</label>
                <input
                  type="password"
                  value={cmsSettings.apiKey || ''}
                  onChange={(e) => setCmsSettings((prev) => ({ ...prev, apiKey: e.target.value }))}
                  placeholder="Your CMS API key"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Webhook URL (Optional)</label>
                <input
                  value={cmsSettings.webhookUrl || ''}
                  onChange={(e) => setCmsSettings((prev) => ({ ...prev, webhookUrl: e.target.value }))}
                  placeholder="https://your-site.com/webhook"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Default Category</label>
                <select
                  value={cmsSettings.defaultCategory || 'general'}
                  onChange={(e) =>
                    setCmsSettings((prev) => ({ ...prev, defaultCategory: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1e3c72]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat.toLowerCase()}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3 rounded-lg border border-slate-200 p-4">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={cmsSettings.syncOnPublish || false}
                    onChange={(e) =>
                      setCmsSettings((prev) => ({ ...prev, syncOnPublish: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#1e3c72] focus:ring-[#1e3c72]"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-700">Sync on Publish</p>
                    <p className="text-xs text-slate-500">Automatically sync content when published</p>
                  </div>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={cmsSettings.autoSync || false}
                    onChange={(e) =>
                      setCmsSettings((prev) => ({ ...prev, autoSync: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#1e3c72] focus:ring-[#1e3c72]"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-700">Auto Sync Updates</p>
                    <p className="text-xs text-slate-500">Sync changes to published content automatically</p>
                  </div>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={cmsSettings.isActive || false}
                    onChange={(e) =>
                      setCmsSettings((prev) => ({ ...prev, isActive: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#1e3c72] focus:ring-[#1e3c72]"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-700">Enable Integration</p>
                    <p className="text-xs text-slate-500">Turn on CMS integration</p>
                  </div>
                </label>
              </div>

              {workspace?.cmsSettings?.lastSyncAt && (
                <p className="text-xs text-slate-500">
                  Last sync: {new Date(workspace.cmsSettings.lastSyncAt).toLocaleString()}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 p-6">
              <button
                onClick={() => setModalView(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCMSSettings}
                className="rounded-lg bg-[#1e3c72] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a5298]"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
