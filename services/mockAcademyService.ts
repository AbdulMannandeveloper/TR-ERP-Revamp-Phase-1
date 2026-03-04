import { UserRole } from '../types';

const wait = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = <T>(obj: T): T => JSON.parse(JSON.stringify(obj));

export type CourseStatus = 'draft' | 'published' | 'archived';
export type EnrollmentStatus = 'enrolled' | 'in-progress' | 'completed' | 'failed';
export type AssessmentType = 'quiz' | 'practical' | 'assignment';
export type CourseCategory = 'critical-thinking' | 'communication' | 'professional-conduct' | 'interview-skills' | 'resume-writing' | 'business-knowledge' | 'client-interaction' | 'technical' | 'leadership' | 'other';

export interface CourseSlide {
  id: number;
  order: number;
  title: string;
  type: 'content' | 'google-slides' | 'video' | 'interactive';
  content?: string;
  embedUrl?: string;
  videoUrl?: string;
  duration_minutes: number;
}

export interface AssessmentQuestion {
  id: number;
  question: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer';
  options?: string[];
  correctAnswer: string | number;
  points: number;
}

export interface CourseAssessment {
  id: number;
  title: string;
  type: AssessmentType;
  questions: AssessmentQuestion[];
  passing_score: number;
  time_limit_minutes: number;
  max_attempts: number;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  category: CourseCategory;
  thumbnail?: string;
  created_by: {
    id: number;
    name: string;
    role: string;
  };
  slides: CourseSlide[];
  assessment?: CourseAssessment;
  status: CourseStatus;
  duration_hours: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  created_at: string;
  updated_at: string;
  published_at?: string;
  enrollment_count: number;
  completion_rate: number;
}

export interface CourseEnrollment {
  id: number;
  course_id: number;
  course_title: string;
  user_id: number;
  user_name: string;
  user_email: string;
  status: EnrollmentStatus;
  progress_percent: number;
  current_slide: number;
  enrolled_at: string;
  started_at?: string;
  completed_at?: string;
  assessment_score?: number;
  assessment_passed?: boolean;
  assessment_attempts: number;
  certificate_issued: boolean;
  certificate_url?: string;
  assigned_by?: {
    id: number;
    name: string;
  };
  due_date?: string;
  rejection_reason?: string;
}

export interface Certificate {
  id: number;
  user_id: number;
  user_name: string;
  course_id: number;
  course_title: string;
  issued_at: string;
  certificate_number: string;
  expiry_date?: string;
  score: number;
  url: string;
}

export interface TrainingPlan {
  id: number;
  candidate_id: number;
  candidate_name: string;
  candidate_email: string;
  rejection_reason: string;
  courses: {
    course_id: number;
    course_title: string;
    required: boolean;
    status: EnrollmentStatus;
    progress_percent: number;
  }[];
  created_at: string;
  created_by: {
    id: number;
    name: string;
  };
  status: 'active' | 'completed' | 'expired';
  completion_deadline: string;
  can_reapply: boolean;
  reapply_after?: string;
}

export interface AcademyWorkspace {
  courses: Course[];
  myEnrollments: CourseEnrollment[];
  myCertificates: Certificate[];
  teamEnrollments: CourseEnrollment[];
  trainingPlans: TrainingPlan[];
  stats: {
    totalCourses: number;
    publishedCourses: number;
    totalEnrollments: number;
    completionRate: number;
    certificatesIssued: number;
    activeTrainingPlans: number;
  };
  permissions: {
    canCreateCourse: boolean;
    canPublishCourse: boolean;
    canAssignCourse: boolean;
    canViewAllEnrollments: boolean;
    canManageTrainingPlans: boolean;
  };
}

// Mock Data
const coursesDb: Course[] = [
  {
    id: 1,
    title: 'Critical Thinking Fundamentals',
    description: 'Develop essential critical thinking skills to analyze problems, evaluate evidence, and make sound decisions in professional settings.',
    category: 'critical-thinking',
    created_by: { id: 900, name: 'Hira Malik', role: 'HR' },
    slides: [
      { id: 1, order: 1, title: 'Introduction to Critical Thinking', type: 'content', content: 'Critical thinking is the ability to analyze and evaluate information objectively...', duration_minutes: 10 },
      { id: 2, order: 2, title: 'The Critical Thinking Process', type: 'google-slides', embedUrl: 'https://docs.google.com/presentation/d/e/example/embed', duration_minutes: 20 },
      { id: 3, order: 3, title: 'Analyzing Arguments', type: 'content', content: 'Learn to identify premises, conclusions, and logical fallacies...', duration_minutes: 15 },
      { id: 4, order: 4, title: 'Problem-Solving Framework', type: 'video', videoUrl: 'https://example.com/video/critical-thinking.mp4', duration_minutes: 12 },
    ],
    assessment: {
      id: 1,
      title: 'Critical Thinking Assessment',
      type: 'quiz',
      questions: [
        { id: 1, question: 'What is the first step in critical thinking?', type: 'multiple-choice', options: ['Identify the problem', 'Make assumptions', 'Jump to conclusions', 'Ignore evidence'], correctAnswer: 0, points: 10 },
        { id: 2, question: 'Critical thinking requires emotional detachment from the topic.', type: 'true-false', correctAnswer: 'true', points: 10 },
        { id: 3, question: 'A logical fallacy is a valid form of argument.', type: 'true-false', correctAnswer: 'false', points: 10 },
        { id: 4, question: 'Which of the following is NOT a critical thinking skill?', type: 'multiple-choice', options: ['Analysis', 'Evaluation', 'Memorization', 'Inference'], correctAnswer: 2, points: 10 },
      ],
      passing_score: 70,
      time_limit_minutes: 30,
      max_attempts: 3,
    },
    status: 'published',
    duration_hours: 2,
    difficulty: 'beginner',
    tags: ['critical-thinking', 'problem-solving', 'decision-making'],
    created_at: '2025-10-15T10:00:00Z',
    updated_at: '2025-11-01T14:30:00Z',
    published_at: '2025-11-01T14:30:00Z',
    enrollment_count: 45,
    completion_rate: 78,
  },
  {
    id: 2,
    title: 'Business Communication Excellence',
    description: 'Master professional communication skills including email etiquette, presentation skills, and cross-cultural communication.',
    category: 'communication',
    created_by: { id: 102, name: 'Areeb Hassan', role: 'Manager' },
    slides: [
      { id: 5, order: 1, title: 'Principles of Business Communication', type: 'content', content: 'Effective business communication is clear, concise, and professional...', duration_minutes: 15 },
      { id: 6, order: 2, title: 'Email Etiquette', type: 'google-slides', embedUrl: 'https://docs.google.com/presentation/d/e/email-etiquette/embed', duration_minutes: 20 },
      { id: 7, order: 3, title: 'Presentation Skills', type: 'video', videoUrl: 'https://example.com/video/presentations.mp4', duration_minutes: 25 },
      { id: 8, order: 4, title: 'Cross-Cultural Communication', type: 'content', content: 'Understanding cultural differences in professional settings...', duration_minutes: 18 },
    ],
    assessment: {
      id: 2,
      title: 'Communication Skills Assessment',
      type: 'quiz',
      questions: [
        { id: 5, question: 'What is the ideal length for a professional email?', type: 'multiple-choice', options: ['As long as needed', 'Brief and to the point', 'One sentence only', 'No limit'], correctAnswer: 1, points: 10 },
        { id: 6, question: 'Active listening is an important communication skill.', type: 'true-false', correctAnswer: 'true', points: 10 },
        { id: 7, question: 'Using jargon is always appropriate in business settings.', type: 'true-false', correctAnswer: 'false', points: 10 },
      ],
      passing_score: 70,
      time_limit_minutes: 20,
      max_attempts: 3,
    },
    status: 'published',
    duration_hours: 3,
    difficulty: 'intermediate',
    tags: ['communication', 'email', 'presentations', 'soft-skills'],
    created_at: '2025-09-20T09:00:00Z',
    updated_at: '2025-10-15T11:00:00Z',
    published_at: '2025-10-15T11:00:00Z',
    enrollment_count: 62,
    completion_rate: 85,
  },
  {
    id: 3,
    title: 'Professional Conduct & Workplace Ethics',
    description: 'Learn professional behavior standards, workplace ethics, and how to maintain professionalism in challenging situations.',
    category: 'professional-conduct',
    created_by: { id: 900, name: 'Hira Malik', role: 'HR' },
    slides: [
      { id: 9, order: 1, title: 'Workplace Ethics Overview', type: 'content', content: 'Professional conduct encompasses behavior, attitude, and ethics...', duration_minutes: 12 },
      { id: 10, order: 2, title: 'Handling Workplace Conflicts', type: 'google-slides', embedUrl: 'https://docs.google.com/presentation/d/e/conflicts/embed', duration_minutes: 20 },
      { id: 11, order: 3, title: 'Dress Code and Appearance', type: 'content', content: 'Professional appearance guidelines for various work environments...', duration_minutes: 10 },
    ],
    assessment: {
      id: 3,
      title: 'Professional Conduct Assessment',
      type: 'quiz',
      questions: [
        { id: 8, question: 'What should you do if you witness unethical behavior?', type: 'multiple-choice', options: ['Ignore it', 'Report to appropriate channels', 'Participate', 'Gossip about it'], correctAnswer: 1, points: 10 },
        { id: 9, question: 'Punctuality is a sign of professionalism.', type: 'true-false', correctAnswer: 'true', points: 10 },
      ],
      passing_score: 80,
      time_limit_minutes: 15,
      max_attempts: 2,
    },
    status: 'published',
    duration_hours: 1.5,
    difficulty: 'beginner',
    tags: ['ethics', 'professionalism', 'workplace', 'conduct'],
    created_at: '2025-08-10T08:00:00Z',
    updated_at: '2025-09-05T16:00:00Z',
    published_at: '2025-09-05T16:00:00Z',
    enrollment_count: 78,
    completion_rate: 92,
  },
  {
    id: 4,
    title: 'Interview Skills Mastery',
    description: 'Prepare for job interviews with techniques for answering common questions, body language tips, and confidence building.',
    category: 'interview-skills',
    created_by: { id: 900, name: 'Hira Malik', role: 'HR' },
    slides: [
      { id: 12, order: 1, title: 'Understanding the Interview Process', type: 'content', content: 'Different types of interviews and what to expect...', duration_minutes: 15 },
      { id: 13, order: 2, title: 'Common Interview Questions', type: 'google-slides', embedUrl: 'https://docs.google.com/presentation/d/e/interview-qa/embed', duration_minutes: 30 },
      { id: 14, order: 3, title: 'Body Language Tips', type: 'video', videoUrl: 'https://example.com/video/body-language.mp4', duration_minutes: 20 },
      { id: 15, order: 4, title: 'Mock Interview Practice', type: 'interactive', duration_minutes: 25 },
    ],
    assessment: {
      id: 4,
      title: 'Interview Readiness Assessment',
      type: 'practical',
      questions: [
        { id: 10, question: 'Tell me about yourself - what is the ideal approach?', type: 'multiple-choice', options: ['Life story', 'Professional summary', 'Personal hobbies', 'Salary expectations'], correctAnswer: 1, points: 15 },
        { id: 11, question: 'Maintaining eye contact shows confidence.', type: 'true-false', correctAnswer: 'true', points: 10 },
        { id: 12, question: 'It is okay to speak negatively about previous employers.', type: 'true-false', correctAnswer: 'false', points: 10 },
      ],
      passing_score: 75,
      time_limit_minutes: 25,
      max_attempts: 3,
    },
    status: 'published',
    duration_hours: 2.5,
    difficulty: 'intermediate',
    tags: ['interview', 'career', 'job-search', 'preparation'],
    created_at: '2025-07-01T10:00:00Z',
    updated_at: '2025-08-20T12:00:00Z',
    published_at: '2025-08-20T12:00:00Z',
    enrollment_count: 120,
    completion_rate: 88,
  },
  {
    id: 5,
    title: 'Resume Writing Workshop',
    description: 'Create compelling resumes that stand out. Learn formatting, content strategies, and ATS optimization techniques.',
    category: 'resume-writing',
    created_by: { id: 102, name: 'Areeb Hassan', role: 'Manager' },
    slides: [
      { id: 16, order: 1, title: 'Resume Fundamentals', type: 'content', content: 'The purpose of a resume and what recruiters look for...', duration_minutes: 15 },
      { id: 17, order: 2, title: 'Resume Templates & Formatting', type: 'google-slides', embedUrl: 'https://docs.google.com/presentation/d/e/resume-templates/embed', duration_minutes: 25 },
      { id: 18, order: 3, title: 'Writing Impactful Bullet Points', type: 'content', content: 'Use action verbs and quantify achievements...', duration_minutes: 20 },
    ],
    assessment: {
      id: 5,
      title: 'Resume Knowledge Check',
      type: 'quiz',
      questions: [
        { id: 13, question: 'What is the ideal length for an entry-level resume?', type: 'multiple-choice', options: ['3+ pages', '1 page', '5 pages', 'No limit'], correctAnswer: 1, points: 10 },
        { id: 14, question: 'ATS stands for Applicant Tracking System.', type: 'true-false', correctAnswer: 'true', points: 10 },
      ],
      passing_score: 70,
      time_limit_minutes: 15,
      max_attempts: 3,
    },
    status: 'published',
    duration_hours: 1.5,
    difficulty: 'beginner',
    tags: ['resume', 'career', 'job-search', 'writing'],
    created_at: '2025-06-15T09:00:00Z',
    updated_at: '2025-07-10T14:00:00Z',
    published_at: '2025-07-10T14:00:00Z',
    enrollment_count: 95,
    completion_rate: 90,
  },
  {
    id: 6,
    title: 'Client Interaction & Relationship Management',
    description: 'Build strong client relationships through effective communication, expectation management, and professional service delivery.',
    category: 'client-interaction',
    created_by: { id: 900, name: 'Hira Malik', role: 'HR' },
    slides: [
      { id: 19, order: 1, title: 'Understanding Client Needs', type: 'content', content: 'Active listening and requirement gathering techniques...', duration_minutes: 18 },
      { id: 20, order: 2, title: 'Managing Client Expectations', type: 'google-slides', embedUrl: 'https://docs.google.com/presentation/d/e/client-management/embed', duration_minutes: 25 },
      { id: 21, order: 3, title: 'Handling Difficult Situations', type: 'video', videoUrl: 'https://example.com/video/client-situations.mp4', duration_minutes: 22 },
    ],
    assessment: {
      id: 6,
      title: 'Client Relations Assessment',
      type: 'quiz',
      questions: [
        { id: 15, question: 'What is the first step when a client is unhappy?', type: 'multiple-choice', options: ['Defend yourself', 'Listen actively', 'Blame others', 'End the call'], correctAnswer: 1, points: 15 },
        { id: 16, question: 'Under-promise and over-deliver is a good strategy.', type: 'true-false', correctAnswer: 'true', points: 10 },
      ],
      passing_score: 75,
      time_limit_minutes: 20,
      max_attempts: 3,
    },
    status: 'published',
    duration_hours: 2,
    difficulty: 'intermediate',
    tags: ['client', 'relationship', 'communication', 'service'],
    created_at: '2025-05-20T11:00:00Z',
    updated_at: '2025-06-15T10:00:00Z',
    published_at: '2025-06-15T10:00:00Z',
    enrollment_count: 58,
    completion_rate: 82,
  },
  {
    id: 7,
    title: 'Business Knowledge & Terminology',
    description: 'Essential business concepts, industry terminology, and organizational structures for professional environments.',
    category: 'business-knowledge',
    created_by: { id: 102, name: 'Areeb Hassan', role: 'Manager' },
    slides: [
      { id: 22, order: 1, title: 'Business Fundamentals', type: 'content', content: 'Core business concepts every professional should know...', duration_minutes: 20 },
      { id: 23, order: 2, title: 'Industry Terminology', type: 'google-slides', embedUrl: 'https://docs.google.com/presentation/d/e/business-terms/embed', duration_minutes: 25 },
      { id: 24, order: 3, title: 'Organizational Structures', type: 'content', content: 'Understanding hierarchies, departments, and reporting...', duration_minutes: 18 },
    ],
    assessment: {
      id: 7,
      title: 'Business Knowledge Assessment',
      type: 'quiz',
      questions: [
        { id: 17, question: 'What does ROI stand for?', type: 'multiple-choice', options: ['Return on Investment', 'Rate of Interest', 'Range of Income', 'Risk of Inflation'], correctAnswer: 0, points: 10 },
        { id: 18, question: 'KPI stands for Key Performance Indicator.', type: 'true-false', correctAnswer: 'true', points: 10 },
      ],
      passing_score: 70,
      time_limit_minutes: 20,
      max_attempts: 3,
    },
    status: 'published',
    duration_hours: 2,
    difficulty: 'beginner',
    tags: ['business', 'terminology', 'fundamentals', 'corporate'],
    created_at: '2025-04-10T08:00:00Z',
    updated_at: '2025-05-05T09:00:00Z',
    published_at: '2025-05-05T09:00:00Z',
    enrollment_count: 72,
    completion_rate: 86,
  },
  {
    id: 8,
    title: 'Leadership Fundamentals',
    description: 'Develop leadership skills including team management, delegation, motivation, and strategic thinking.',
    category: 'leadership',
    created_by: { id: 900, name: 'Hira Malik', role: 'HR' },
    slides: [
      { id: 25, order: 1, title: 'What Makes a Good Leader', type: 'content', content: 'Leadership qualities and styles...', duration_minutes: 20 },
      { id: 26, order: 2, title: 'Team Management', type: 'google-slides', embedUrl: 'https://docs.google.com/presentation/d/e/team-management/embed', duration_minutes: 30 },
      { id: 27, order: 3, title: 'Delegation & Empowerment', type: 'video', videoUrl: 'https://example.com/video/delegation.mp4', duration_minutes: 25 },
    ],
    assessment: {
      id: 8,
      title: 'Leadership Assessment',
      type: 'quiz',
      questions: [
        { id: 19, question: 'Which leadership style involves team input in decisions?', type: 'multiple-choice', options: ['Autocratic', 'Democratic', 'Laissez-faire', 'Transactional'], correctAnswer: 1, points: 10 },
        { id: 20, question: 'Micromanagement is an effective leadership strategy.', type: 'true-false', correctAnswer: 'false', points: 10 },
      ],
      passing_score: 75,
      time_limit_minutes: 20,
      max_attempts: 3,
    },
    status: 'published',
    duration_hours: 3,
    difficulty: 'advanced',
    tags: ['leadership', 'management', 'team', 'strategy'],
    created_at: '2025-03-01T10:00:00Z',
    updated_at: '2025-04-15T11:00:00Z',
    published_at: '2025-04-15T11:00:00Z',
    enrollment_count: 35,
    completion_rate: 75,
  },
];

const enrollmentsDb: CourseEnrollment[] = [
  {
    id: 1,
    course_id: 1,
    course_title: 'Critical Thinking Fundamentals',
    user_id: 101,
    user_name: 'Muhammad Asnan',
    user_email: 'asnan@telerelation.com',
    status: 'completed',
    progress_percent: 100,
    current_slide: 4,
    enrolled_at: '2025-11-10T09:00:00Z',
    started_at: '2025-11-10T09:30:00Z',
    completed_at: '2025-11-25T14:00:00Z',
    assessment_score: 85,
    assessment_passed: true,
    assessment_attempts: 1,
    certificate_issued: true,
    certificate_url: 'https://certificates.telerelation.com/cert-001',
  },
  {
    id: 2,
    course_id: 2,
    course_title: 'Business Communication Excellence',
    user_id: 101,
    user_name: 'Muhammad Asnan',
    user_email: 'asnan@telerelation.com',
    status: 'in-progress',
    progress_percent: 60,
    current_slide: 2,
    enrolled_at: '2025-12-01T10:00:00Z',
    started_at: '2025-12-01T10:30:00Z',
    assessment_attempts: 0,
    certificate_issued: false,
  },
  {
    id: 3,
    course_id: 3,
    course_title: 'Professional Conduct & Workplace Ethics',
    user_id: 101,
    user_name: 'Muhammad Asnan',
    user_email: 'asnan@telerelation.com',
    status: 'enrolled',
    progress_percent: 0,
    current_slide: 0,
    enrolled_at: '2026-01-05T08:00:00Z',
    assessment_attempts: 0,
    certificate_issued: false,
    assigned_by: { id: 900, name: 'Hira Malik' },
    due_date: '2026-02-28',
  },
  {
    id: 4,
    course_id: 1,
    course_title: 'Critical Thinking Fundamentals',
    user_id: 103,
    user_name: 'Sarah Khan',
    user_email: 'sarah.khan@telerelation.com',
    status: 'in-progress',
    progress_percent: 40,
    current_slide: 2,
    enrolled_at: '2025-12-15T11:00:00Z',
    started_at: '2025-12-15T11:30:00Z',
    assessment_attempts: 0,
    certificate_issued: false,
  },
  {
    id: 5,
    course_id: 4,
    course_title: 'Interview Skills Mastery',
    user_id: 104,
    user_name: 'Bilal Ahmed',
    user_email: 'bilal.ahmed@telerelation.com',
    status: 'completed',
    progress_percent: 100,
    current_slide: 4,
    enrolled_at: '2025-11-01T09:00:00Z',
    started_at: '2025-11-01T10:00:00Z',
    completed_at: '2025-11-20T16:00:00Z',
    assessment_score: 90,
    assessment_passed: true,
    assessment_attempts: 1,
    certificate_issued: true,
    certificate_url: 'https://certificates.telerelation.com/cert-005',
  },
  {
    id: 6,
    course_id: 5,
    course_title: 'Resume Writing Workshop',
    user_id: 105,
    user_name: 'Zain Ali',
    user_email: 'zain.ali@telerelation.com',
    status: 'failed',
    progress_percent: 100,
    current_slide: 3,
    enrolled_at: '2025-10-20T08:00:00Z',
    started_at: '2025-10-20T09:00:00Z',
    completed_at: '2025-11-05T14:00:00Z',
    assessment_score: 55,
    assessment_passed: false,
    assessment_attempts: 3,
    certificate_issued: false,
  },
];

const certificatesDb: Certificate[] = [
  {
    id: 1,
    user_id: 101,
    user_name: 'Muhammad Asnan',
    course_id: 1,
    course_title: 'Critical Thinking Fundamentals',
    issued_at: '2025-11-25T14:30:00Z',
    certificate_number: 'TRA-CT-2025-001',
    score: 85,
    url: 'https://certificates.telerelation.com/cert-001',
  },
  {
    id: 2,
    user_id: 104,
    user_name: 'Bilal Ahmed',
    course_id: 4,
    course_title: 'Interview Skills Mastery',
    issued_at: '2025-11-20T16:30:00Z',
    certificate_number: 'TRA-IS-2025-005',
    score: 90,
    url: 'https://certificates.telerelation.com/cert-005',
  },
];

const trainingPlansDb: TrainingPlan[] = [
  {
    id: 1,
    candidate_id: 5001,
    candidate_name: 'Ahmed Raza',
    candidate_email: 'ahmed.raza@example.com',
    rejection_reason: 'Needs improvement in communication skills',
    courses: [
      { course_id: 2, course_title: 'Business Communication Excellence', required: true, status: 'in-progress', progress_percent: 45 },
      { course_id: 6, course_title: 'Client Interaction & Relationship Management', required: true, status: 'enrolled', progress_percent: 0 },
    ],
    created_at: '2025-12-01T10:00:00Z',
    created_by: { id: 900, name: 'Hira Malik' },
    status: 'active',
    completion_deadline: '2026-03-01',
    can_reapply: false,
    reapply_after: '2026-03-15',
  },
  {
    id: 2,
    candidate_id: 5002,
    candidate_name: 'Fatima Noor',
    candidate_email: 'fatima.noor@example.com',
    rejection_reason: 'Interview skills need development',
    courses: [
      { course_id: 4, course_title: 'Interview Skills Mastery', required: true, status: 'completed', progress_percent: 100 },
      { course_id: 3, course_title: 'Professional Conduct & Workplace Ethics', required: false, status: 'completed', progress_percent: 100 },
    ],
    created_at: '2025-10-15T09:00:00Z',
    created_by: { id: 900, name: 'Hira Malik' },
    status: 'completed',
    completion_deadline: '2026-01-15',
    can_reapply: true,
    reapply_after: '2026-01-20',
  },
];

const categoryLabels: Record<CourseCategory, string> = {
  'critical-thinking': 'Critical Thinking',
  'communication': 'Communication',
  'professional-conduct': 'Professional Conduct',
  'interview-skills': 'Interview Skills',
  'resume-writing': 'Resume Writing',
  'business-knowledge': 'Business Knowledge',
  'client-interaction': 'Client Interaction',
  'technical': 'Technical Skills',
  'leadership': 'Leadership',
  'other': 'Other',
};

export const mockAcademyService = {
  async getWorkspace(userRole: UserRole, userId: number): Promise<AcademyWorkspace> {
    await wait();

    const isAdmin = userRole === UserRole.ADMIN;
    const isHR = userRole === UserRole.HR;
    const isManager = userRole === UserRole.MANAGER;

    const permissions = {
      canCreateCourse: true, // Everyone can create courses
      canPublishCourse: isAdmin || isHR, // Only Admin/HR can publish
      canAssignCourse: isAdmin || isHR, // Only Admin/HR can assign
      canViewAllEnrollments: isAdmin || isHR || isManager,
      canManageTrainingPlans: isAdmin || isHR,
    };

    const publishedCourses = coursesDb.filter(c => c.status === 'published');
    const myEnrollments = enrollmentsDb.filter(e => e.user_id === userId);
    const myCertificates = certificatesDb.filter(c => c.user_id === userId);

    let teamEnrollments: CourseEnrollment[] = [];
    if (isAdmin || isHR) {
      teamEnrollments = clone(enrollmentsDb);
    } else if (isManager) {
      // Manager sees their team's enrollments
      const teamMemberIds = [101, 103, 104, 105];
      teamEnrollments = enrollmentsDb.filter(e => teamMemberIds.includes(e.user_id));
    }

    return {
      courses: clone(isAdmin || isHR ? coursesDb : publishedCourses),
      myEnrollments: clone(myEnrollments),
      myCertificates: clone(myCertificates),
      teamEnrollments: clone(teamEnrollments),
      trainingPlans: permissions.canManageTrainingPlans ? clone(trainingPlansDb) : [],
      stats: {
        totalCourses: coursesDb.length,
        publishedCourses: publishedCourses.length,
        totalEnrollments: enrollmentsDb.length,
        completionRate: Math.round((enrollmentsDb.filter(e => e.status === 'completed').length / enrollmentsDb.length) * 100),
        certificatesIssued: certificatesDb.length,
        activeTrainingPlans: trainingPlansDb.filter(tp => tp.status === 'active').length,
      },
      permissions,
    };
  },

  async getCourseDetails(courseId: number): Promise<Course | null> {
    await wait();
    const course = coursesDb.find(c => c.id === courseId);
    return course ? clone(course) : null;
  },

  async createCourse(course: Omit<Course, 'id' | 'created_at' | 'updated_at' | 'enrollment_count' | 'completion_rate'>): Promise<Course> {
    await wait();
    const newCourse: Course = {
      ...course,
      id: Math.floor(Math.random() * 10000) + 100,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      enrollment_count: 0,
      completion_rate: 0,
    };
    coursesDb.push(newCourse);
    return clone(newCourse);
  },

  async updateCourse(courseId: number, updates: Partial<Course>): Promise<Course> {
    await wait();
    const course = coursesDb.find(c => c.id === courseId);
    if (!course) throw new Error('Course not found');
    
    Object.assign(course, updates, { updated_at: new Date().toISOString() });
    return clone(course);
  },

  async publishCourse(courseId: number): Promise<Course> {
    await wait();
    const course = coursesDb.find(c => c.id === courseId);
    if (!course) throw new Error('Course not found');
    
    course.status = 'published';
    course.published_at = new Date().toISOString();
    course.updated_at = new Date().toISOString();
    return clone(course);
  },

  async enrollUser(courseId: number, userId: number, userName: string, userEmail: string, assignedBy?: { id: number; name: string }, dueDate?: string): Promise<CourseEnrollment> {
    await wait();
    const course = coursesDb.find(c => c.id === courseId);
    if (!course) throw new Error('Course not found');

    const existingEnrollment = enrollmentsDb.find(e => e.course_id === courseId && e.user_id === userId);
    if (existingEnrollment) throw new Error('User already enrolled in this course');

    const enrollment: CourseEnrollment = {
      id: Math.floor(Math.random() * 10000) + 100,
      course_id: courseId,
      course_title: course.title,
      user_id: userId,
      user_name: userName,
      user_email: userEmail,
      status: 'enrolled',
      progress_percent: 0,
      current_slide: 0,
      enrolled_at: new Date().toISOString(),
      assessment_attempts: 0,
      certificate_issued: false,
      assigned_by: assignedBy,
      due_date: dueDate,
    };

    enrollmentsDb.push(enrollment);
    course.enrollment_count += 1;
    return clone(enrollment);
  },

  async updateEnrollmentProgress(enrollmentId: number, slideIndex: number, progressPercent: number): Promise<CourseEnrollment> {
    await wait();
    const enrollment = enrollmentsDb.find(e => e.id === enrollmentId);
    if (!enrollment) throw new Error('Enrollment not found');

    enrollment.current_slide = slideIndex;
    enrollment.progress_percent = progressPercent;
    
    if (!enrollment.started_at) {
      enrollment.started_at = new Date().toISOString();
    }
    
    if (enrollment.status === 'enrolled') {
      enrollment.status = 'in-progress';
    }

    return clone(enrollment);
  },

  async submitAssessment(enrollmentId: number, score: number, passed: boolean): Promise<CourseEnrollment> {
    await wait();
    const enrollment = enrollmentsDb.find(e => e.id === enrollmentId);
    if (!enrollment) throw new Error('Enrollment not found');

    enrollment.assessment_attempts += 1;
    enrollment.assessment_score = score;
    enrollment.assessment_passed = passed;

    if (passed) {
      enrollment.status = 'completed';
      enrollment.completed_at = new Date().toISOString();
      enrollment.certificate_issued = true;
      enrollment.certificate_url = `https://certificates.telerelation.com/cert-${enrollment.id}`;

      // Create certificate
      const cert: Certificate = {
        id: certificatesDb.length + 1,
        user_id: enrollment.user_id,
        user_name: enrollment.user_name,
        course_id: enrollment.course_id,
        course_title: enrollment.course_title,
        issued_at: new Date().toISOString(),
        certificate_number: `TRA-${enrollment.course_id}-${new Date().getFullYear()}-${String(certificatesDb.length + 1).padStart(3, '0')}`,
        score,
        url: enrollment.certificate_url!,
      };
      certificatesDb.push(cert);
    } else {
      const course = coursesDb.find(c => c.id === enrollment.course_id);
      if (course?.assessment && enrollment.assessment_attempts >= course.assessment.max_attempts) {
        enrollment.status = 'failed';
        enrollment.completed_at = new Date().toISOString();
      }
    }

    return clone(enrollment);
  },

  async createTrainingPlan(
    candidateId: number,
    candidateName: string,
    candidateEmail: string,
    rejectionReason: string,
    courseIds: number[],
    deadline: string,
    createdBy: { id: number; name: string }
  ): Promise<TrainingPlan> {
    await wait();

    const courses = courseIds.map(id => {
      const course = coursesDb.find(c => c.id === id);
      return {
        course_id: id,
        course_title: course?.title || 'Unknown Course',
        required: true,
        status: 'enrolled' as EnrollmentStatus,
        progress_percent: 0,
      };
    });

    const plan: TrainingPlan = {
      id: Math.floor(Math.random() * 10000) + 100,
      candidate_id: candidateId,
      candidate_name: candidateName,
      candidate_email: candidateEmail,
      rejection_reason: rejectionReason,
      courses,
      created_at: new Date().toISOString(),
      created_by: createdBy,
      status: 'active',
      completion_deadline: deadline,
      can_reapply: false,
    };

    trainingPlansDb.push(plan);
    return clone(plan);
  },

  async getTrainingPlan(planId: number): Promise<TrainingPlan | null> {
    await wait();
    const plan = trainingPlansDb.find(p => p.id === planId);
    return plan ? clone(plan) : null;
  },

  getCategoryLabel(category: CourseCategory): string {
    return categoryLabels[category] || category;
  },

  getAllCategories(): { value: CourseCategory; label: string }[] {
    return Object.entries(categoryLabels).map(([value, label]) => ({
      value: value as CourseCategory,
      label,
    }));
  },
};
