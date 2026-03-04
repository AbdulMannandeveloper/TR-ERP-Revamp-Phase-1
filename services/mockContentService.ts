import { UserRole } from '../types';

export type ContentStatus = 'DRAFT' | 'SUBMITTED' | 'IN_REVIEW' | 'CHANGES_REQUESTED' | 'APPROVED' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED';
export type ContentType = 'case-study' | 'research' | 'publication' | 'blog' | 'whitepaper' | 'article';
export type CMSPlatform = 'wordpress' | 'contentful' | 'strapi' | 'sanity' | 'custom';

export interface ContentAuthor {
  id: number;
  name: string;
  email: string;
  department: string;
  avatar?: string;
}

export interface ContentVersion {
  id: number;
  version: number;
  content: string;
  summary: string;
  createdAt: string;
  createdBy: ContentAuthor;
}

export interface ContentComment {
  id: number;
  author: ContentAuthor;
  message: string;
  createdAt: string;
  resolved: boolean;
  section?: string;
}

export interface ContentSubmission {
  id: number;
  title: string;
  slug: string;
  type: ContentType;
  description: string;
  excerpt: string;
  author: ContentAuthor;
  coAuthors: ContentAuthor[];
  content: string;
  featuredImage?: string;
  tags: string[];
  category: string;
  status: ContentStatus;
  versions: ContentVersion[];
  comments: ContentComment[];
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewedBy?: ContentAuthor;
  reviewComments?: string;
  publishedAt: string | null;
  scheduledPublishAt: string | null;
  cmsIntegration?: {
    platform: CMSPlatform;
    externalId?: string;
    syncedAt?: string;
    syncStatus: 'pending' | 'synced' | 'failed';
  };
  seoMeta?: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface CMSSettings {
  id: number;
  platform: CMSPlatform;
  apiEndpoint: string;
  apiKey: string;
  autoSync: boolean;
  syncOnPublish: boolean;
  defaultCategory: string;
  webhookUrl?: string;
  lastSyncAt?: string;
  isActive: boolean;
}

export interface ContentWorkspace {
  submissions: ContentSubmission[];
  drafts: ContentSubmission[];
  approvalQueue: ContentSubmission[];
  inReview: ContentSubmission[];
  publishedContent: ContentSubmission[];
  archivedContent: ContentSubmission[];
  availableAuthors: ContentAuthor[];
  cmsSettings: CMSSettings | null;
  stats: {
    totalSubmissions: number;
    drafts: number;
    pendingReview: number;
    inReview: number;
    changesRequested: number;
    approved: number;
    published: number;
    thisMonthSubmissions: number;
  };
}

const wait = () => new Promise((resolve) => setTimeout(resolve, Math.random() * 300 + 100));

// Available authors for co-authoring
const authorsDb: ContentAuthor[] = [
  { id: 101, name: 'Amara Khan', email: 'amara.khan@telerelation.com', department: 'Research', avatar: 'https://i.pravatar.cc/150?u=amara' },
  { id: 102, name: 'Sarah Chen', email: 'sarah.chen@telerelation.com', department: 'Research', avatar: 'https://i.pravatar.cc/150?u=sarah' },
  { id: 103, name: 'Kiran Sharma', email: 'kiran.sharma@telerelation.com', department: 'HR', avatar: 'https://i.pravatar.cc/150?u=kiran' },
  { id: 104, name: 'James Wilson', email: 'james.wilson@telerelation.com', department: 'HR', avatar: 'https://i.pravatar.cc/150?u=james' },
  { id: 105, name: 'Emily Grant', email: 'emily.grant@telerelation.com', department: 'Marketing', avatar: 'https://i.pravatar.cc/150?u=emily' },
  { id: 106, name: 'Fatima Ali', email: 'fatima.ali@telerelation.com', department: 'Development', avatar: 'https://i.pravatar.cc/150?u=fatima' },
  { id: 107, name: 'Omar Hassan', email: 'omar.hassan@telerelation.com', department: 'Technology', avatar: 'https://i.pravatar.cc/150?u=omar' },
  { id: 108, name: 'Hassan Ahmed', email: 'hassan.ahmed@telerelation.com', department: 'IT', avatar: 'https://i.pravatar.cc/150?u=hassan' },
  { id: 109, name: 'Aisha Malik', email: 'aisha.malik@telerelation.com', department: 'Content', avatar: 'https://i.pravatar.cc/150?u=aisha' },
  { id: 110, name: 'David Park', email: 'david.park@telerelation.com', department: 'Strategy', avatar: 'https://i.pravatar.cc/150?u=david' },
];

// CMS Settings
let cmsSettingsDb: CMSSettings | null = {
  id: 1,
  platform: 'wordpress',
  apiEndpoint: 'https://cms.telerelation.com/wp-json/wp/v2',
  apiKey: '••••••••••••••••',
  autoSync: false,
  syncOnPublish: true,
  defaultCategory: 'insights',
  webhookUrl: 'https://hooks.telerelation.com/cms-webhook',
  lastSyncAt: '2026-03-01T10:00:00Z',
  isActive: true,
};

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 60);
};

const contentDb: ContentSubmission[] = [
  {
    id: 1,
    title: 'Digital Transformation in Pakistani Organizations',
    slug: 'digital-transformation-pakistani-organizations',
    type: 'case-study',
    description: 'A comprehensive case study on how leading organizations are implementing digital transformation strategies.',
    excerpt: 'Explore how Pakistani enterprises are navigating digital transformation in 2026, with insights from 50+ organizations.',
    author: authorsDb[0],
    coAuthors: [authorsDb[1]],
    content: `# Digital Transformation in Pakistani Organizations

## Executive Summary
Digital transformation requires more than just technology adoption. This case study explores how leading Pakistani organizations are implementing comprehensive digital strategies that encompass people, processes, and technology.

## Key Findings
1. **Leadership Commitment**: Organizations with C-suite digital champions show 3x better transformation outcomes
2. **Employee Enablement**: Companies investing in digital literacy programs achieve faster adoption
3. **Customer-Centric Approach**: Successful transformations focus on customer experience first

## Methodology
We surveyed 50+ organizations across banking, retail, and manufacturing sectors in Pakistan over a 12-month period.

## Case Studies
### Case Study 1: Banking Sector
A leading Pakistani bank implemented AI-powered customer service, reducing response time by 60%.

### Case Study 2: Retail Transformation
A major retail chain deployed omnichannel solutions, increasing customer retention by 45%.

## Recommendations
- Start with customer pain points
- Invest in change management
- Build internal digital capabilities`,
    featuredImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
    tags: ['digital transformation', 'pakistan', 'case study', 'enterprise'],
    category: 'Technology',
    status: 'PUBLISHED',
    versions: [
      { id: 1, version: 1, content: 'Initial draft...', summary: 'Initial draft', createdAt: '2026-02-10T09:00:00Z', createdBy: authorsDb[0] },
      { id: 2, version: 2, content: 'Added case studies...', summary: 'Added case studies section', createdAt: '2026-02-12T14:00:00Z', createdBy: authorsDb[1] },
    ],
    comments: [],
    submittedAt: '2026-02-15T10:00:00Z',
    reviewedAt: '2026-02-18T14:30:00Z',
    reviewedBy: { id: 900, name: 'Admin User', email: 'admin@telerelation.com', department: 'Administration' },
    publishedAt: '2026-02-20T09:00:00Z',
    scheduledPublishAt: null,
    cmsIntegration: { platform: 'wordpress', externalId: 'wp-1234', syncedAt: '2026-02-20T09:05:00Z', syncStatus: 'synced' },
    seoMeta: { metaTitle: 'Digital Transformation Case Study - Pakistani Organizations 2026', metaDescription: 'Discover how Pakistani organizations are successfully implementing digital transformation strategies with real case studies and actionable insights.', keywords: ['digital transformation', 'pakistan business', 'technology adoption'] },
    createdAt: '2026-02-10T09:00:00Z',
    updatedAt: '2026-02-20T09:05:00Z',
  },
  {
    id: 2,
    title: 'Remote Work Best Practices for Tech Teams',
    slug: 'remote-work-best-practices-tech-teams',
    type: 'research',
    description: 'Research findings on effective remote work practices for distributed tech teams.',
    excerpt: 'Our comprehensive research on remote work reveals key strategies for maintaining productivity and team cohesion in distributed environments.',
    author: authorsDb[3],
    coAuthors: [],
    content: `# Remote Work Best Practices for Tech Teams

## Research Overview
Our research surveyed 500+ remote workers across 50 organizations to identify best practices for distributed tech teams.

## Key Statistics
- 78% of respondents report higher productivity when working remotely
- 65% prefer hybrid work arrangements
- Communication tools are cited as the most critical success factor

## Best Practices
1. **Asynchronous Communication First**: Document decisions and use async tools
2. **Structured Check-ins**: Daily standups and weekly one-on-ones
3. **Virtual Team Building**: Regular social activities and team events
4. **Clear Boundaries**: Respect work-life balance and time zones

## Recommendations for Managers
- Set clear expectations and deliverables
- Trust your team and focus on outcomes
- Invest in collaboration tools`,
    featuredImage: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800',
    tags: ['remote work', 'tech teams', 'productivity', 'research'],
    category: 'Workplace',
    status: 'APPROVED',
    versions: [
      { id: 3, version: 1, content: 'Initial research findings...', summary: 'Initial draft with survey results', createdAt: '2026-02-15T10:00:00Z', createdBy: authorsDb[3] },
    ],
    comments: [
      { id: 1, author: { id: 900, name: 'Admin User', email: 'admin@telerelation.com', department: 'Administration' }, message: 'Great research! Ready for publication.', createdAt: '2026-02-22T09:15:00Z', resolved: true },
    ],
    submittedAt: '2026-02-20T11:00:00Z',
    reviewedAt: '2026-02-22T09:15:00Z',
    reviewedBy: { id: 900, name: 'Admin User', email: 'admin@telerelation.com', department: 'Administration' },
    publishedAt: null,
    scheduledPublishAt: '2026-03-10T09:00:00Z',
    seoMeta: { metaTitle: 'Remote Work Research: Best Practices for Tech Teams', metaDescription: 'Research-backed best practices for managing distributed tech teams effectively.', keywords: ['remote work', 'distributed teams', 'tech management'] },
    createdAt: '2026-02-15T10:00:00Z',
    updatedAt: '2026-02-22T09:15:00Z',
  },
  {
    id: 3,
    title: 'AI in HR: Opportunities and Risks',
    slug: 'ai-hr-opportunities-risks',
    type: 'whitepaper',
    description: 'Whitepaper examining AI adoption in HR functions and associated considerations.',
    excerpt: 'An in-depth analysis of how artificial intelligence is reshaping human resources, with practical guidance for responsible implementation.',
    author: authorsDb[2],
    coAuthors: [authorsDb[4]],
    content: `# AI in HR: Opportunities and Risks

## Abstract
Artificial Intelligence is transforming HR operations in unprecedented ways. This whitepaper examines both the opportunities and risks associated with AI adoption in human resources.

## Opportunities
### Recruitment
- Automated resume screening
- AI-powered candidate matching
- Bias reduction in initial screening

### Employee Experience
- Personalized learning recommendations
- Intelligent chatbots for HR queries
- Predictive analytics for retention

## Risks and Considerations
### Ethical Concerns
- Algorithmic bias
- Privacy implications
- Transparency in decision-making

### Implementation Challenges
- Integration with existing systems
- Change management
- Skills gap

## Recommendations
1. Start with low-risk applications
2. Ensure human oversight
3. Regular bias audits
4. Clear communication with employees`,
    featuredImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
    tags: ['artificial intelligence', 'HR technology', 'whitepaper', 'ethics'],
    category: 'Technology',
    status: 'IN_REVIEW',
    versions: [
      { id: 4, version: 1, content: 'Initial whitepaper draft...', summary: 'First draft', createdAt: '2026-02-18T10:00:00Z', createdBy: authorsDb[2] },
      { id: 5, version: 2, content: 'Added risk section...', summary: 'Added detailed risk analysis', createdAt: '2026-02-23T11:00:00Z', createdBy: authorsDb[4] },
    ],
    comments: [
      { id: 2, author: { id: 900, name: 'Content Manager', email: 'content@telerelation.com', department: 'Content' }, message: 'Please add more specific examples from Pakistani context.', createdAt: '2026-02-26T10:00:00Z', resolved: false, section: 'Opportunities' },
    ],
    submittedAt: '2026-02-25T13:00:00Z',
    reviewedAt: null,
    publishedAt: null,
    scheduledPublishAt: null,
    createdAt: '2026-02-18T10:00:00Z',
    updatedAt: '2026-02-25T13:00:00Z',
  },
  {
    id: 4,
    title: 'Building High-Performance Teams in Dynamic Markets',
    slug: 'building-high-performance-teams-dynamic-markets',
    type: 'publication',
    description: 'Publication on team building strategies in rapidly changing business environments.',
    excerpt: 'Learn how to build and maintain high-performance teams that thrive in volatile, uncertain business environments.',
    author: authorsDb[5],
    coAuthors: [],
    content: `# Building High-Performance Teams in Dynamic Markets

## Introduction
High-performance teams require continuous adaptation and development. In today's dynamic markets, the ability to build resilient teams is more critical than ever.

## Work in Progress
- Framework development
- Case study collection
- Expert interviews

## Draft Outline
1. Defining high-performance in dynamic contexts
2. Key characteristics of adaptive teams
3. Leadership behaviors that enable performance
4. Measurement and continuous improvement`,
    featuredImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800',
    tags: ['team building', 'leadership', 'performance', 'draft'],
    category: 'Leadership',
    status: 'DRAFT',
    versions: [
      { id: 6, version: 1, content: 'Initial outline...', summary: 'Started outline', createdAt: '2026-02-28T14:00:00Z', createdBy: authorsDb[5] },
    ],
    comments: [],
    submittedAt: null,
    reviewedAt: null,
    publishedAt: null,
    scheduledPublishAt: null,
    createdAt: '2026-02-28T14:00:00Z',
    updatedAt: '2026-03-01T10:30:00Z',
  },
  {
    id: 5,
    title: 'Cybersecurity Essentials for Remote Workers',
    slug: 'cybersecurity-essentials-remote-workers',
    type: 'case-study',
    description: 'Case study on implementing security best practices for distributed teams.',
    excerpt: 'A practical guide to cybersecurity for remote work environments based on real implementation experiences.',
    author: authorsDb[7],
    coAuthors: [],
    content: `# Cybersecurity Essentials for Remote Workers

## Overview
Security in remote work environments presents unique challenges that require comprehensive solutions.

## Key Security Measures
1. VPN usage
2. Multi-factor authentication
3. Secure home network setup
4. Device management policies

## Implementation Case
[Content pending expansion]`,
    featuredImage: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800',
    tags: ['cybersecurity', 'remote work', 'IT security'],
    category: 'Technology',
    status: 'CHANGES_REQUESTED',
    versions: [
      { id: 7, version: 1, content: 'Initial draft...', summary: 'First draft', createdAt: '2026-02-05T08:00:00Z', createdBy: authorsDb[7] },
    ],
    comments: [
      { id: 3, author: { id: 900, name: 'Admin User', email: 'admin@telerelation.com', department: 'Administration' }, message: 'Please expand on implementation details and include more examples from Pakistani context.', createdAt: '2026-02-14T16:00:00Z', resolved: false },
    ],
    submittedAt: '2026-02-12T09:00:00Z',
    reviewedAt: '2026-02-14T16:00:00Z',
    reviewedBy: { id: 900, name: 'Admin User', email: 'admin@telerelation.com', department: 'Administration' },
    reviewComments: 'Please expand on implementation details and include more examples from Pakistani context.',
    publishedAt: null,
    scheduledPublishAt: null,
    createdAt: '2026-02-05T08:00:00Z',
    updatedAt: '2026-02-14T16:00:00Z',
  },
  {
    id: 6,
    title: 'The Future of Hybrid Work in Pakistan',
    slug: 'future-hybrid-work-pakistan',
    type: 'article',
    description: 'An exploration of how hybrid work models are evolving in Pakistani enterprises.',
    excerpt: 'Discover the emerging trends in hybrid work arrangements across Pakistani organizations.',
    author: authorsDb[8],
    coAuthors: [authorsDb[9]],
    content: `# The Future of Hybrid Work in Pakistan

## Introduction
As organizations settle into post-pandemic realities, hybrid work has become the new normal. This article explores emerging patterns in Pakistani workplaces.

## Current Trends
- Flexible office policies
- Technology investments
- Cultural adaptations

## Challenges
- Infrastructure limitations
- Management mindset shifts
- Employee wellbeing

## Looking Ahead
The future of work in Pakistan will be defined by flexibility, technology, and a renewed focus on employee experience.`,
    featuredImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    tags: ['hybrid work', 'pakistan', 'future of work', 'trends'],
    category: 'Workplace',
    status: 'SUBMITTED',
    versions: [
      { id: 8, version: 1, content: 'Initial article...', summary: 'First draft', createdAt: '2026-03-01T09:00:00Z', createdBy: authorsDb[8] },
    ],
    comments: [],
    submittedAt: '2026-03-02T14:00:00Z',
    reviewedAt: null,
    publishedAt: null,
    scheduledPublishAt: null,
    createdAt: '2026-03-01T09:00:00Z',
    updatedAt: '2026-03-02T14:00:00Z',
  },
  {
    id: 7,
    title: 'Employee Wellness Programs: ROI Analysis',
    slug: 'employee-wellness-programs-roi-analysis',
    type: 'research',
    description: 'Research on the return on investment of corporate wellness initiatives.',
    excerpt: 'Data-driven analysis of how wellness programs impact business outcomes.',
    author: authorsDb[2],
    coAuthors: [authorsDb[3]],
    content: `# Employee Wellness Programs: ROI Analysis

## Research Objective
Quantify the business impact of corporate wellness programs across Pakistani organizations.

## Methodology
- Survey of 200+ companies
- Financial analysis of wellness investments
- Employee engagement correlation

## Key Findings
[Research in progress]`,
    featuredImage: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
    tags: ['wellness', 'ROI', 'employee benefits', 'research'],
    category: 'HR',
    status: 'DRAFT',
    versions: [],
    comments: [],
    submittedAt: null,
    reviewedAt: null,
    publishedAt: null,
    scheduledPublishAt: null,
    createdAt: '2026-03-03T10:00:00Z',
    updatedAt: '2026-03-03T10:00:00Z',
  },
];

export const mockContentService = {
  async getWorkspace(userId: number, userRole: UserRole): Promise<ContentWorkspace> {
    await wait();

    const isContentManager = userRole === UserRole.ADMIN || userRole === UserRole.HR;
    const userSubmissions = contentDb.filter(
      (content) => content.author.id === userId || content.coAuthors.some((ca) => ca.id === userId)
    );

    const thisMonth = new Date();
    thisMonth.setDate(1);

    return {
      submissions: userSubmissions,
      drafts: contentDb.filter((c) => c.status === 'DRAFT'),
      approvalQueue: isContentManager ? contentDb.filter((c) => c.status === 'SUBMITTED') : [],
      inReview: contentDb.filter((c) => c.status === 'IN_REVIEW'),
      publishedContent: contentDb.filter((c) => c.status === 'PUBLISHED'),
      archivedContent: contentDb.filter((c) => c.status === 'ARCHIVED'),
      availableAuthors: authorsDb,
      cmsSettings: isContentManager ? cmsSettingsDb : null,
      stats: {
        totalSubmissions: contentDb.length,
        drafts: contentDb.filter((c) => c.status === 'DRAFT').length,
        pendingReview: contentDb.filter((c) => c.status === 'SUBMITTED').length,
        inReview: contentDb.filter((c) => c.status === 'IN_REVIEW').length,
        changesRequested: contentDb.filter((c) => c.status === 'CHANGES_REQUESTED').length,
        approved: contentDb.filter((c) => c.status === 'APPROVED').length,
        published: contentDb.filter((c) => c.status === 'PUBLISHED').length,
        thisMonthSubmissions: contentDb.filter(
          (c) => new Date(c.submittedAt || c.createdAt) >= thisMonth
        ).length,
      },
    };
  },

  async getContentById(contentId: number): Promise<ContentSubmission | null> {
    await wait();
    return contentDb.find((c) => c.id === contentId) || null;
  },

  async createDraft(userId: number, data: Partial<ContentSubmission>): Promise<ContentSubmission> {
    await wait();

    const author = authorsDb.find((a) => a.id === userId) || {
      id: userId,
      name: 'Current User',
      email: 'user@telerelation.com',
      department: 'General',
    };

    const newContent: ContentSubmission = {
      id: Math.max(...contentDb.map((c) => c.id), 0) + 1,
      title: data.title || 'Untitled',
      slug: generateSlug(data.title || 'untitled'),
      type: data.type || 'article',
      description: data.description || '',
      excerpt: data.excerpt || '',
      author,
      coAuthors: data.coAuthors || [],
      content: data.content || '',
      featuredImage: data.featuredImage,
      tags: data.tags || [],
      category: data.category || 'General',
      status: 'DRAFT',
      versions: [],
      comments: [],
      submittedAt: null,
      reviewedAt: null,
      publishedAt: null,
      scheduledPublishAt: null,
      seoMeta: data.seoMeta,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    contentDb.push(newContent);
    return newContent;
  },

  async saveDraft(contentId: number, updates: Partial<ContentSubmission>): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    // Create a version if content changed
    if (updates.content && updates.content !== content.content) {
      const newVersion: ContentVersion = {
        id: Math.max(...content.versions.map((v) => v.id), 0) + 1,
        version: content.versions.length + 1,
        content: content.content,
        summary: 'Auto-saved version',
        createdAt: new Date().toISOString(),
        createdBy: content.author,
      };
      content.versions.push(newVersion);
    }

    Object.assign(content, {
      ...updates,
      slug: updates.title ? generateSlug(updates.title) : content.slug,
      updatedAt: new Date().toISOString(),
    });

    return content;
  },

  async submitForReview(contentId: number): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    content.status = 'SUBMITTED';
    content.submittedAt = new Date().toISOString();
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async assignReviewer(contentId: number, reviewerId: number): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    const reviewer = authorsDb.find((a) => a.id === reviewerId);
    if (!reviewer) throw new Error('Reviewer not found');

    content.status = 'IN_REVIEW';
    content.reviewedBy = reviewer;
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async addComment(contentId: number, authorId: number, message: string, section?: string): Promise<ContentComment> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    const author = authorsDb.find((a) => a.id === authorId) || {
      id: authorId,
      name: 'Reviewer',
      email: 'reviewer@telerelation.com',
      department: 'Content',
    };

    const comment: ContentComment = {
      id: Math.max(...content.comments.map((c) => c.id), 0) + 1,
      author,
      message,
      createdAt: new Date().toISOString(),
      resolved: false,
      section,
    };

    content.comments.push(comment);
    content.updatedAt = new Date().toISOString();

    return comment;
  },

  async resolveComment(contentId: number, commentId: number): Promise<void> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    const comment = content.comments.find((c) => c.id === commentId);
    if (comment) {
      comment.resolved = true;
    }
  },

  async requestChanges(contentId: number, reviewerId: number, comments: string): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    const reviewer = authorsDb.find((a) => a.id === reviewerId) || {
      id: reviewerId,
      name: 'Reviewer',
      email: 'reviewer@telerelation.com',
      department: 'Content',
    };

    content.status = 'CHANGES_REQUESTED';
    content.reviewedAt = new Date().toISOString();
    content.reviewedBy = reviewer;
    content.reviewComments = comments;
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async approveContent(contentId: number, approverId: number): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    const approver = authorsDb.find((a) => a.id === approverId) || {
      id: approverId,
      name: 'Approver',
      email: 'approver@telerelation.com',
      department: 'Content',
    };

    content.status = 'APPROVED';
    content.reviewedAt = new Date().toISOString();
    content.reviewedBy = approver;
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async rejectContent(contentId: number, reviewerId: number, reason: string): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    const reviewer = authorsDb.find((a) => a.id === reviewerId) || {
      id: reviewerId,
      name: 'Reviewer',
      email: 'reviewer@telerelation.com',
      department: 'Content',
    };

    content.status = 'REJECTED';
    content.reviewedAt = new Date().toISOString();
    content.reviewedBy = reviewer;
    content.reviewComments = reason;
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async publishContent(contentId: number): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    content.status = 'PUBLISHED';
    content.publishedAt = new Date().toISOString();
    content.updatedAt = new Date().toISOString();

    // Simulate CMS sync
    if (cmsSettingsDb?.syncOnPublish) {
      content.cmsIntegration = {
        platform: cmsSettingsDb.platform,
        externalId: `wp-${content.id}-${Date.now()}`,
        syncedAt: new Date().toISOString(),
        syncStatus: 'synced',
      };
    }

    return content;
  },

  async schedulePublish(contentId: number, publishAt: string): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    content.scheduledPublishAt = publishAt;
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async unpublishContent(contentId: number): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    content.status = 'APPROVED';
    content.publishedAt = null;
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async archiveContent(contentId: number): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    content.status = 'ARCHIVED';
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async addCoAuthor(contentId: number, authorId: number): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    const author = authorsDb.find((a) => a.id === authorId);
    if (!author) throw new Error('Author not found');

    if (!content.coAuthors.find((ca) => ca.id === authorId)) {
      content.coAuthors.push(author);
      content.updatedAt = new Date().toISOString();
    }

    return content;
  },

  async removeCoAuthor(contentId: number, authorId: number): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    content.coAuthors = content.coAuthors.filter((ca) => ca.id !== authorId);
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async syncToCMS(contentId: number): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    if (!cmsSettingsDb?.isActive) {
      throw new Error('CMS integration is not active');
    }

    content.cmsIntegration = {
      platform: cmsSettingsDb.platform,
      externalId: content.cmsIntegration?.externalId || `wp-${content.id}-${Date.now()}`,
      syncedAt: new Date().toISOString(),
      syncStatus: 'synced',
    };
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async updateCMSSettings(settings: Partial<CMSSettings>): Promise<CMSSettings> {
    await wait();

    if (!cmsSettingsDb) {
      cmsSettingsDb = {
        id: 1,
        platform: settings.platform || 'wordpress',
        apiEndpoint: settings.apiEndpoint || '',
        apiKey: settings.apiKey || '',
        autoSync: settings.autoSync || false,
        syncOnPublish: settings.syncOnPublish || true,
        defaultCategory: settings.defaultCategory || 'general',
        isActive: settings.isActive || false,
      };
    } else {
      Object.assign(cmsSettingsDb, settings);
    }

    return cmsSettingsDb;
  },

  async getCMSSettings(): Promise<CMSSettings | null> {
    await wait();
    return cmsSettingsDb;
  },

  async deleteContent(contentId: number): Promise<void> {
    await wait();

    const index = contentDb.findIndex((c) => c.id === contentId);
    if (index === -1) throw new Error('Content not found');

    contentDb.splice(index, 1);
  },

  getAvailableAuthors(): ContentAuthor[] {
    return authorsDb;
  },
};
