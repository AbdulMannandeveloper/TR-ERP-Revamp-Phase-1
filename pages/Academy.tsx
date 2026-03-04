import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Filter,
  GraduationCap,
  Layers,
  Play,
  Plus,
  Search,
  Send,
  Star,
  Target,
  TrendingUp,
  User,
  Users,
  Video,
  X,
} from 'lucide-react';
import { UserRole } from '../types';
import {
  AcademyWorkspace,
  Course,
  CourseCategory,
  CourseEnrollment,
  TrainingPlan,
  mockAcademyService,
} from '../services/mockAcademyService';

interface AcademyProps {
  userRole: UserRole;
  userId: number;
}

const roleUserNames: Record<UserRole, string> = {
  [UserRole.EMPLOYEE]: 'Muhammad Asnan',
  [UserRole.MANAGER]: 'Areeb Hassan',
  [UserRole.HR]: 'Hira Malik',
  [UserRole.ADMIN]: 'Hira Malik',
  [UserRole.CLIENT]: 'Acme Client Admin',
};

const statusColors: Record<string, string> = {
  'enrolled': 'bg-blue-100 text-blue-700',
  'in-progress': 'bg-amber-100 text-amber-700',
  'completed': 'bg-emerald-100 text-emerald-700',
  'failed': 'bg-red-100 text-red-700',
};

const statusLabels: Record<string, string> = {
  'enrolled': 'Enrolled',
  'in-progress': 'In Progress',
  'completed': 'Completed',
  'failed': 'Failed',
};

const difficultyColors: Record<string, string> = {
  'beginner': 'bg-green-100 text-green-700',
  'intermediate': 'bg-blue-100 text-blue-700',
  'advanced': 'bg-purple-100 text-purple-700',
};

export const Academy: React.FC<AcademyProps> = ({ userRole, userId }) => {
  const [workspace, setWorkspace] = useState<AcademyWorkspace | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'courses' | 'my-learning' | 'certificates' | 'team' | 'training-plans'>('courses');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CourseCategory | 'all'>('all');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Modals
  const [showCourseDetail, setShowCourseDetail] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [showAssignCourse, setShowAssignCourse] = useState(false);
  const [showTrainingPlanForm, setShowTrainingPlanForm] = useState(false);

  // Create Course form state
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    category: 'other' as CourseCategory,
    difficulty: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
    duration_hours: 1,
    tags: '',
  });

  // Assign Course form state
  const [assignForm, setAssignForm] = useState({
    userId: 0,
    userName: '',
    userEmail: '',
    dueDate: '',
  });

  // Training Plan form state
  const [trainingPlanForm, setTrainingPlanForm] = useState({
    candidateName: '',
    candidateEmail: '',
    rejectionReason: '',
    selectedCourses: [] as number[],
    deadline: '',
  });

  const pushToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadWorkspace = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await mockAcademyService.getWorkspace(userRole, userId);
      setWorkspace(data);
    } catch (err) {
      pushToast('Failed to load academy data', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [userRole, userId]);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const handleEnroll = async (courseId: number) => {
    try {
      await mockAcademyService.enrollUser(
        courseId,
        userId,
        roleUserNames[userRole],
        `${roleUserNames[userRole].toLowerCase().replace(' ', '.')}@telerelation.com`
      );
      pushToast('Successfully enrolled in course!', 'success');
      setShowCourseDetail(false);
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to enroll', 'error');
    }
  };

  const handleCreateCourse = async () => {
    if (!newCourse.title.trim() || !newCourse.description.trim()) {
      pushToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      await mockAcademyService.createCourse({
        title: newCourse.title.trim(),
        description: newCourse.description.trim(),
        category: newCourse.category,
        difficulty: newCourse.difficulty,
        duration_hours: newCourse.duration_hours,
        tags: newCourse.tags.split(',').map(t => t.trim()).filter(Boolean),
        created_by: { id: userId, name: roleUserNames[userRole], role: userRole },
        slides: [],
        status: 'draft',
      });
      pushToast('Course created successfully!', 'success');
      setShowCreateCourse(false);
      setNewCourse({ title: '', description: '', category: 'other', difficulty: 'beginner', duration_hours: 1, tags: '' });
      await loadWorkspace();
    } catch (err) {
      pushToast('Failed to create course', 'error');
    }
  };

  const handleAssignCourse = async () => {
    if (!selectedCourse || !assignForm.userName.trim() || !assignForm.userEmail.trim()) {
      pushToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      await mockAcademyService.enrollUser(
        selectedCourse.id,
        assignForm.userId || Math.floor(Math.random() * 1000) + 200,
        assignForm.userName.trim(),
        assignForm.userEmail.trim(),
        { id: userId, name: roleUserNames[userRole] },
        assignForm.dueDate || undefined
      );
      pushToast('Course assigned successfully!', 'success');
      setShowAssignCourse(false);
      setAssignForm({ userId: 0, userName: '', userEmail: '', dueDate: '' });
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to assign course', 'error');
    }
  };

  const handleCreateTrainingPlan = async () => {
    if (!trainingPlanForm.candidateName.trim() || !trainingPlanForm.candidateEmail.trim() || !trainingPlanForm.rejectionReason.trim() || trainingPlanForm.selectedCourses.length === 0 || !trainingPlanForm.deadline) {
      pushToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      await mockAcademyService.createTrainingPlan(
        Math.floor(Math.random() * 10000) + 5000,
        trainingPlanForm.candidateName.trim(),
        trainingPlanForm.candidateEmail.trim(),
        trainingPlanForm.rejectionReason.trim(),
        trainingPlanForm.selectedCourses,
        trainingPlanForm.deadline,
        { id: userId, name: roleUserNames[userRole] }
      );
      pushToast('Training plan created successfully!', 'success');
      setShowTrainingPlanForm(false);
      setTrainingPlanForm({ candidateName: '', candidateEmail: '', rejectionReason: '', selectedCourses: [], deadline: '' });
      await loadWorkspace();
    } catch (err) {
      pushToast('Failed to create training plan', 'error');
    }
  };

  const filteredCourses = workspace?.courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }) || [];

  const categories = mockAcademyService.getAllCategories();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading Academy...</p>
        </div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load academy data. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'} text-white`}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Telerelation Academy</h1>
          <p className="text-gray-600 mt-1">Develop your skills with courses, assessments, and certifications</p>
        </div>
        {workspace.permissions.canCreateCourse && (
          <button
            onClick={() => setShowCreateCourse(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus size={18} />
            Create Course
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{workspace.stats.publishedCourses}</p>
              <p className="text-xs text-gray-500">Courses</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <Play className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{workspace.myEnrollments.filter(e => e.status === 'in-progress').length}</p>
              <p className="text-xs text-gray-500">In Progress</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{workspace.myEnrollments.filter(e => e.status === 'completed').length}</p>
              <p className="text-xs text-gray-500">Completed</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{workspace.myCertificates.length}</p>
              <p className="text-xs text-gray-500">Certificates</p>
            </div>
          </div>
        </div>
        {workspace.permissions.canViewAllEnrollments && (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{workspace.stats.totalEnrollments}</p>
                  <p className="text-xs text-gray-500">Enrollments</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{workspace.stats.completionRate}%</p>
                  <p className="text-xs text-gray-500">Completion</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-6 overflow-x-auto">
          {[
            { id: 'courses', label: 'All Courses', icon: BookOpen },
            { id: 'my-learning', label: 'My Learning', icon: GraduationCap },
            { id: 'certificates', label: 'Certificates', icon: Award },
            ...(workspace.permissions.canViewAllEnrollments ? [{ id: 'team', label: 'Team Progress', icon: Users }] : []),
            ...(workspace.permissions.canManageTrainingPlans ? [{ id: 'training-plans', label: 'Training Plans', icon: Target }] : []),
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 pb-3 px-1 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* All Courses Tab */}
      {activeTab === 'courses' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as CourseCategory | 'all')}
                className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Course Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const isEnrolled = workspace.myEnrollments.some(e => e.course_id === course.id);
              return (
                <div
                  key={course.id}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition cursor-pointer"
                  onClick={() => { setSelectedCourse(course); setShowCourseDetail(true); }}
                >
                  <div className="h-32 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                    <BookOpen className="w-12 h-12 text-white/80" />
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${difficultyColors[course.difficulty]}`}>
                        {course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)}
                      </span>
                      {isEnrolled && (
                        <span className="text-xs font-medium px-2 py-1 rounded-full bg-emerald-100 text-emerald-700">
                          Enrolled
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{course.title}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">{course.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {course.duration_hours}h
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {course.enrollment_count} enrolled
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        {course.completion_rate}% complete
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredCourses.length === 0 && (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No courses found matching your criteria.</p>
            </div>
          )}
        </div>
      )}

      {/* My Learning Tab */}
      {activeTab === 'my-learning' && (
        <div className="space-y-4">
          {workspace.myEnrollments.length > 0 ? (
            <div className="space-y-4">
              {workspace.myEnrollments.map((enrollment) => (
                <div key={enrollment.id} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-gray-900">{enrollment.course_title}</h3>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusColors[enrollment.status]}`}>
                          {statusLabels[enrollment.status]}
                        </span>
                      </div>
                      {enrollment.assigned_by && (
                        <p className="text-xs text-gray-500 mb-2">
                          Assigned by {enrollment.assigned_by.name}
                          {enrollment.due_date && ` - Due: ${new Date(enrollment.due_date).toLocaleDateString()}`}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>Progress: {enrollment.progress_percent}%</span>
                        {enrollment.assessment_score !== undefined && (
                          <span>Assessment Score: {enrollment.assessment_score}%</span>
                        )}
                      </div>
                      <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${enrollment.status === 'completed' ? 'bg-emerald-500' : enrollment.status === 'failed' ? 'bg-red-500' : 'bg-indigo-500'}`}
                          style={{ width: `${enrollment.progress_percent}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {enrollment.status !== 'completed' && enrollment.status !== 'failed' && (
                        <button className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition">
                          {enrollment.status === 'enrolled' ? 'Start Course' : 'Continue'}
                        </button>
                      )}
                      {enrollment.certificate_issued && (
                        <a
                          href={enrollment.certificate_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-4 py-2 border border-emerald-300 text-emerald-700 text-sm font-semibold rounded-lg hover:bg-emerald-50 transition"
                        >
                          <Award className="w-4 h-4" />
                          View Certificate
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
              <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">You have not enrolled in any courses yet.</p>
              <button
                onClick={() => setActiveTab('courses')}
                className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition"
              >
                Browse Courses
              </button>
            </div>
          )}
        </div>
      )}

      {/* Certificates Tab */}
      {activeTab === 'certificates' && (
        <div className="space-y-4">
          {workspace.myCertificates.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workspace.myCertificates.map((cert) => (
                <div key={cert.id} className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl border border-amber-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Award className="w-10 h-10 text-amber-600" />
                    <span className="text-xs font-mono text-amber-700 bg-amber-100 px-2 py-1 rounded">
                      {cert.certificate_number}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{cert.course_title}</h3>
                  <div className="space-y-1 text-sm text-gray-600 mb-4">
                    <p>Issued: {new Date(cert.issued_at).toLocaleDateString()}</p>
                    <p>Score: {cert.score}%</p>
                  </div>
                  <a
                    href={cert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-amber-700 font-semibold text-sm hover:text-amber-800"
                  >
                    View Certificate <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
              <Award className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No certificates earned yet. Complete courses to earn certifications!</p>
            </div>
          )}
        </div>
      )}

      {/* Team Progress Tab */}
      {activeTab === 'team' && workspace.permissions.canViewAllEnrollments && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Employee</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Course</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Progress</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Score</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Enrolled</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {workspace.teamEnrollments.map((enrollment) => (
                  <tr key={enrollment.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-semibold text-gray-900">{enrollment.user_name}</p>
                        <p className="text-xs text-gray-500">{enrollment.user_email}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{enrollment.course_title}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusColors[enrollment.status]}`}>
                        {statusLabels[enrollment.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-1.5">
                          <div
                            className="h-1.5 rounded-full bg-indigo-500"
                            style={{ width: `${enrollment.progress_percent}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500">{enrollment.progress_percent}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {enrollment.assessment_score !== undefined ? `${enrollment.assessment_score}%` : '-'}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(enrollment.enrolled_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Training Plans Tab */}
      {activeTab === 'training-plans' && workspace.permissions.canManageTrainingPlans && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setShowTrainingPlanForm(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition"
            >
              <Plus size={18} />
              Create Training Plan
            </button>
          </div>

          {workspace.trainingPlans.length > 0 ? (
            <div className="space-y-4">
              {workspace.trainingPlans.map((plan) => (
                <div key={plan.id} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-gray-900">{plan.candidate_name}</h3>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                          plan.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                          plan.status === 'active' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {plan.status.charAt(0).toUpperCase() + plan.status.slice(1)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{plan.candidate_email}</p>
                    </div>
                    {plan.can_reapply && (
                      <span className="text-xs font-medium px-2 py-1 rounded-full bg-emerald-100 text-emerald-700">
                        Eligible to Reapply
                      </span>
                    )}
                  </div>
                  
                  <div className="bg-amber-50 rounded-lg p-3 mb-4">
                    <p className="text-xs font-semibold text-amber-700 mb-1">Rejection Reason:</p>
                    <p className="text-sm text-amber-900">{plan.rejection_reason}</p>
                  </div>

                  <div className="space-y-2 mb-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase">Assigned Courses:</p>
                    {plan.courses.map((course) => (
                      <div key={course.course_id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-700">{course.course_title}</span>
                          {course.required && (
                            <span className="text-xs text-red-600">(Required)</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-16 bg-gray-200 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full ${course.status === 'completed' ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                              style={{ width: `${course.progress_percent}%` }}
                            />
                          </div>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded ${statusColors[course.status]}`}>
                            {statusLabels[course.status]}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Created by {plan.created_by.name} on {new Date(plan.created_at).toLocaleDateString()}</span>
                    <span>Deadline: {new Date(plan.completion_deadline).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
              <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No training plans created yet.</p>
            </div>
          )}
        </div>
      )}

      {/* Course Detail Modal */}
      {showCourseDetail && selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="h-40 bg-gradient-to-br from-indigo-500 to-purple-600 relative">
              <button
                onClick={() => setShowCourseDetail(false)}
                className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white"
              >
                <X size={18} />
              </button>
              <div className="absolute bottom-4 left-6">
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${difficultyColors[selectedCourse.difficulty]}`}>
                  {selectedCourse.difficulty.charAt(0).toUpperCase() + selectedCourse.difficulty.slice(1)}
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedCourse.title}</h2>
              <p className="text-gray-600 mb-4">{selectedCourse.description}</p>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <Clock className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                  <p className="text-sm font-semibold text-gray-900">{selectedCourse.duration_hours}h</p>
                  <p className="text-xs text-gray-500">Duration</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <Layers className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                  <p className="text-sm font-semibold text-gray-900">{selectedCourse.slides.length}</p>
                  <p className="text-xs text-gray-500">Slides</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <Users className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                  <p className="text-sm font-semibold text-gray-900">{selectedCourse.enrollment_count}</p>
                  <p className="text-xs text-gray-500">Enrolled</p>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Course Content</h3>
                <div className="space-y-2">
                  {selectedCourse.slides.map((slide, idx) => (
                    <div key={slide.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-xs font-semibold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{slide.title}</p>
                        <p className="text-xs text-gray-500">{slide.duration_minutes} min</p>
                      </div>
                      {slide.type === 'video' && <Video className="w-4 h-4 text-gray-400" />}
                      {slide.type === 'google-slides' && <FileText className="w-4 h-4 text-gray-400" />}
                    </div>
                  ))}
                </div>
              </div>

              {selectedCourse.assessment && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-3">Assessment</h3>
                  <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-5 h-5 text-amber-600" />
                      <span className="font-medium text-amber-900">{selectedCourse.assessment.title}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-amber-700">Passing Score</p>
                        <p className="font-semibold text-amber-900">{selectedCourse.assessment.passing_score}%</p>
                      </div>
                      <div>
                        <p className="text-amber-700">Time Limit</p>
                        <p className="font-semibold text-amber-900">{selectedCourse.assessment.time_limit_minutes} min</p>
                      </div>
                      <div>
                        <p className="text-amber-700">Max Attempts</p>
                        <p className="font-semibold text-amber-900">{selectedCourse.assessment.max_attempts}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 mb-4">
                {selectedCourse.tags.map((tag) => (
                  <span key={tag} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>

              <p className="text-xs text-gray-500">
                Created by {selectedCourse.created_by.name} ({selectedCourse.created_by.role})
              </p>
            </div>

            <div className="border-t border-gray-200 p-4 bg-gray-50 flex items-center justify-between">
              <button
                onClick={() => setShowCourseDetail(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition"
              >
                Close
              </button>
              <div className="flex gap-2">
                {workspace.permissions.canAssignCourse && (
                  <button
                    onClick={() => { setShowCourseDetail(false); setShowAssignCourse(true); }}
                    className="px-4 py-2 border border-indigo-300 text-indigo-700 font-semibold rounded-lg hover:bg-indigo-50 transition"
                  >
                    Assign to Employee
                  </button>
                )}
                {!workspace.myEnrollments.some(e => e.course_id === selectedCourse.id) && (
                  <button
                    onClick={() => handleEnroll(selectedCourse.id)}
                    className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition"
                  >
                    Enroll Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Course Modal */}
      {showCreateCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-5 rounded-t-2xl flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Plus className="w-6 h-6" />
                <div>
                  <h2 className="text-xl font-bold">Create New Course</h2>
                  <p className="text-sm text-white/80">Add a new course to the academy</p>
                </div>
              </div>
              <button onClick={() => setShowCreateCourse(false)} className="text-white/60 hover:text-white text-2xl">
                &times;
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Course Title *</label>
                <input
                  type="text"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                  placeholder="e.g., Advanced Communication Skills"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
                <textarea
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  rows={3}
                  placeholder="Describe what learners will gain from this course..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                  <select
                    value={newCourse.category}
                    onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value as CourseCategory })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    {categories.map((cat) => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Difficulty</label>
                  <select
                    value={newCourse.difficulty}
                    onChange={(e) => setNewCourse({ ...newCourse, difficulty: e.target.value as any })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (hours)</label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={newCourse.duration_hours}
                  onChange={(e) => setNewCourse({ ...newCourse, duration_hours: parseFloat(e.target.value) || 1 })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={newCourse.tags}
                  onChange={(e) => setNewCourse({ ...newCourse, tags: e.target.value })}
                  placeholder="e.g., communication, soft-skills, professional"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <p className="text-xs text-gray-500">
                Note: Course will be created as a draft. {workspace.permissions.canPublishCourse ? 'You can publish it after adding slides and assessment.' : 'An Admin or HR will need to publish it.'}
              </p>
            </div>

            <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => setShowCreateCourse(false)}
                className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCourse}
                className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
              >
                Create Course
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Course Modal */}
      {showAssignCourse && selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-5 rounded-t-2xl flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Send className="w-6 h-6" />
                <div>
                  <h2 className="text-xl font-bold">Assign Course</h2>
                  <p className="text-sm text-white/80">{selectedCourse.title}</p>
                </div>
              </div>
              <button onClick={() => setShowAssignCourse(false)} className="text-white/60 hover:text-white text-2xl">
                &times;
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Employee Name *</label>
                <input
                  type="text"
                  value={assignForm.userName}
                  onChange={(e) => setAssignForm({ ...assignForm, userName: e.target.value })}
                  placeholder="Enter employee name"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Employee Email *</label>
                <input
                  type="email"
                  value={assignForm.userEmail}
                  onChange={(e) => setAssignForm({ ...assignForm, userEmail: e.target.value })}
                  placeholder="Enter employee email"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Due Date (optional)</label>
                <input
                  type="date"
                  value={assignForm.dueDate}
                  onChange={(e) => setAssignForm({ ...assignForm, dueDate: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => setShowAssignCourse(false)}
                className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignCourse}
                className="px-5 py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition"
              >
                Assign Course
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Training Plan Modal */}
      {showTrainingPlanForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-6 py-5 rounded-t-2xl flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Target className="w-6 h-6" />
                <div>
                  <h2 className="text-xl font-bold">Create Training Plan</h2>
                  <p className="text-sm text-white/80">Assign courses to rejected candidates</p>
                </div>
              </div>
              <button onClick={() => setShowTrainingPlanForm(false)} className="text-white/60 hover:text-white text-2xl">
                &times;
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Candidate Name *</label>
                <input
                  type="text"
                  value={trainingPlanForm.candidateName}
                  onChange={(e) => setTrainingPlanForm({ ...trainingPlanForm, candidateName: e.target.value })}
                  placeholder="Enter candidate name"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Candidate Email *</label>
                <input
                  type="email"
                  value={trainingPlanForm.candidateEmail}
                  onChange={(e) => setTrainingPlanForm({ ...trainingPlanForm, candidateEmail: e.target.value })}
                  placeholder="Enter candidate email"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Rejection Reason *</label>
                <textarea
                  value={trainingPlanForm.rejectionReason}
                  onChange={(e) => setTrainingPlanForm({ ...trainingPlanForm, rejectionReason: e.target.value })}
                  rows={2}
                  placeholder="Why was this candidate rejected? This helps identify training needs."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Assign Courses *</label>
                <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-3">
                  {workspace.courses.filter(c => c.status === 'published').map((course) => (
                    <label key={course.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input
                        type="checkbox"
                        checked={trainingPlanForm.selectedCourses.includes(course.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setTrainingPlanForm({ ...trainingPlanForm, selectedCourses: [...trainingPlanForm.selectedCourses, course.id] });
                          } else {
                            setTrainingPlanForm({ ...trainingPlanForm, selectedCourses: trainingPlanForm.selectedCourses.filter(id => id !== course.id) });
                          }
                        }}
                        className="w-4 h-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{course.title}</p>
                        <p className="text-xs text-gray-500">{mockAcademyService.getCategoryLabel(course.category)}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Completion Deadline *</label>
                <input
                  type="date"
                  value={trainingPlanForm.deadline}
                  onChange={(e) => setTrainingPlanForm({ ...trainingPlanForm, deadline: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>

              <p className="text-xs text-gray-500">
                After completing all required courses, the candidate will be eligible to re-apply for positions.
              </p>
            </div>

            <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => setShowTrainingPlanForm(false)}
                className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTrainingPlan}
                className="px-5 py-2 rounded-lg bg-amber-600 text-white font-medium hover:bg-amber-700 transition"
              >
                Create Training Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
