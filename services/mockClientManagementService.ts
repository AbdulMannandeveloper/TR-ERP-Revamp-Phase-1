// Mock Client Management Service

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = <T>(obj: T): T => JSON.parse(JSON.stringify(obj));

export type ClientStatus = 'active' | 'inactive' | 'onboarding' | 'churned';
export type InviteStatus = 'pending' | 'accepted' | 'rejected' | 'expired';
export type WorkingType = 'full-time' | 'part-time' | 'hourly' | 'contract';

export interface Client {
  id: number;
  name: string;
  logo?: string;
  industry: string;
  website?: string;
  address: string;
  city: string;
  country: string;
  status: ClientStatus;
  contractStartDate: string;
  contractEndDate?: string;
  primaryContact: {
    name: string;
    email: string;
    phone: string;
  };
  totalAssignedEmployees: number;
  activeProjects: number;
  monthlyBillingAmount: number;
  currency: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClientUser {
  id: number;
  clientId: number;
  name: string;
  email: string;
  phone?: string;
  designation: string;
  department?: string;
  status: InviteStatus;
  invitedAt: string;
  invitedBy: string;
  acceptedAt?: string;
  rejectedAt?: string;
  lastLoginAt?: string;
  isAdmin: boolean;
  permissions: string[];
}

export interface EmployeeAssignment {
  id: number;
  clientId: number;
  employeeId: number;
  employeeName: string;
  employeeEmail: string;
  employeeDesignation: string;
  employeeDepartment: string;
  workingType: WorkingType;
  hoursPerWeek: number;
  hourlyRate: number;
  monthlyRate: number;
  currency: string;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  projectName?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AvailableEmployee {
  id: number;
  name: string;
  email: string;
  designation: string;
  department: string;
  currentUtilization: number;
  skills: string[];
}

// Mock Data
const clientsDb: Client[] = [
  {
    id: 1,
    name: 'Nestle Pakistan',
    logo: 'https://logo.clearbit.com/nestle.com',
    industry: 'FMCG / Food & Beverage',
    website: 'https://www.nestle.pk',
    address: '308 Upper Mall, Lahore',
    city: 'Lahore',
    country: 'Pakistan',
    status: 'active',
    contractStartDate: '2024-01-15',
    primaryContact: {
      name: 'Ahmed Raza',
      email: 'ahmed.raza@nestle.pk',
      phone: '+92 321 1234567',
    },
    totalAssignedEmployees: 8,
    activeProjects: 3,
    monthlyBillingAmount: 45000,
    currency: 'USD',
    notes: 'Strategic partner since 2024. Focus on digital transformation projects.',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2026-02-01T15:30:00Z',
  },
  {
    id: 2,
    name: 'Tameer Microfinance Bank',
    logo: 'https://logo.clearbit.com/tameerbank.com',
    industry: 'Banking / Financial Services',
    website: 'https://www.tameerbank.com',
    address: 'Clifton Block 5, Karachi',
    city: 'Karachi',
    country: 'Pakistan',
    status: 'active',
    contractStartDate: '2023-06-01',
    primaryContact: {
      name: 'Fatima Sheikh',
      email: 'fatima.sheikh@tameerbank.com',
      phone: '+92 333 9876543',
    },
    totalAssignedEmployees: 12,
    activeProjects: 5,
    monthlyBillingAmount: 78000,
    currency: 'USD',
    notes: 'Long-term client. Core banking system modernization ongoing.',
    createdAt: '2023-05-20T09:00:00Z',
    updatedAt: '2026-01-28T11:00:00Z',
  },
  {
    id: 3,
    name: 'Rain Partners',
    logo: 'https://logo.clearbit.com/rain.co',
    industry: 'Technology / FinTech',
    website: 'https://www.rain.co',
    address: 'DIFC, Dubai',
    city: 'Dubai',
    country: 'UAE',
    status: 'active',
    contractStartDate: '2024-09-01',
    primaryContact: {
      name: 'Omar Al-Rashid',
      email: 'omar@rain.co',
      phone: '+971 50 1234567',
    },
    totalAssignedEmployees: 5,
    activeProjects: 2,
    monthlyBillingAmount: 62000,
    currency: 'USD',
    notes: 'Crypto exchange platform development.',
    createdAt: '2024-08-15T14:00:00Z',
    updatedAt: '2026-02-10T09:00:00Z',
  },
  {
    id: 4,
    name: 'Acme Corporation',
    logo: 'https://logo.clearbit.com/acme.com',
    industry: 'Manufacturing',
    website: 'https://www.acme.com',
    address: '123 Industrial Zone',
    city: 'Islamabad',
    country: 'Pakistan',
    status: 'onboarding',
    contractStartDate: '2026-02-01',
    primaryContact: {
      name: 'Kamran Ali',
      email: 'kamran.ali@acme.com',
      phone: '+92 300 1112233',
    },
    totalAssignedEmployees: 0,
    activeProjects: 0,
    monthlyBillingAmount: 0,
    currency: 'USD',
    notes: 'New client - ERP implementation project starting Q1 2026.',
    createdAt: '2026-01-25T10:00:00Z',
    updatedAt: '2026-02-15T16:00:00Z',
  },
  {
    id: 5,
    name: 'Global Logistics Ltd',
    logo: 'https://logo.clearbit.com/dhl.com',
    industry: 'Logistics / Supply Chain',
    website: 'https://www.globallogistics.pk',
    address: 'Port Area, Karachi',
    city: 'Karachi',
    country: 'Pakistan',
    status: 'inactive',
    contractStartDate: '2022-03-01',
    contractEndDate: '2025-12-31',
    primaryContact: {
      name: 'Saad Malik',
      email: 'saad.malik@globallogistics.pk',
      phone: '+92 311 5556677',
    },
    totalAssignedEmployees: 0,
    activeProjects: 0,
    monthlyBillingAmount: 0,
    currency: 'USD',
    notes: 'Contract ended. Potential renewal discussions in Q2 2026.',
    createdAt: '2022-02-20T08:00:00Z',
    updatedAt: '2025-12-31T23:59:00Z',
  },
];

const clientUsersDb: ClientUser[] = [
  // Nestle users
  {
    id: 101,
    clientId: 1,
    name: 'Ahmed Raza',
    email: 'ahmed.raza@nestle.pk',
    phone: '+92 321 1234567',
    designation: 'IT Director',
    department: 'Information Technology',
    status: 'accepted',
    invitedAt: '2024-01-12T10:00:00Z',
    invitedBy: 'Hira Malik',
    acceptedAt: '2024-01-13T09:30:00Z',
    lastLoginAt: '2026-02-20T14:00:00Z',
    isAdmin: true,
    permissions: ['view_team', 'approve_leaves', 'view_reports', 'manage_users'],
  },
  {
    id: 102,
    clientId: 1,
    name: 'Sara Iqbal',
    email: 'sara.iqbal@nestle.pk',
    phone: '+92 333 2223344',
    designation: 'Project Manager',
    department: 'Digital Transformation',
    status: 'accepted',
    invitedAt: '2024-02-01T11:00:00Z',
    invitedBy: 'Hira Malik',
    acceptedAt: '2024-02-02T10:00:00Z',
    lastLoginAt: '2026-02-19T16:30:00Z',
    isAdmin: false,
    permissions: ['view_team', 'view_reports'],
  },
  {
    id: 103,
    clientId: 1,
    name: 'Ali Hassan',
    email: 'ali.hassan@nestle.pk',
    designation: 'Technical Lead',
    department: 'Engineering',
    status: 'pending',
    invitedAt: '2026-02-18T09:00:00Z',
    invitedBy: 'Hira Malik',
    isAdmin: false,
    permissions: ['view_team'],
  },
  // Tameer users
  {
    id: 201,
    clientId: 2,
    name: 'Fatima Sheikh',
    email: 'fatima.sheikh@tameerbank.com',
    phone: '+92 333 9876543',
    designation: 'CTO',
    department: 'Technology',
    status: 'accepted',
    invitedAt: '2023-05-25T10:00:00Z',
    invitedBy: 'Hira Malik',
    acceptedAt: '2023-05-26T08:00:00Z',
    lastLoginAt: '2026-02-21T10:00:00Z',
    isAdmin: true,
    permissions: ['view_team', 'approve_leaves', 'view_reports', 'manage_users', 'view_billing'],
  },
  {
    id: 202,
    clientId: 2,
    name: 'Usman Ghani',
    email: 'usman.ghani@tameerbank.com',
    designation: 'Product Owner',
    department: 'Digital Banking',
    status: 'accepted',
    invitedAt: '2023-07-10T14:00:00Z',
    invitedBy: 'Ahmed Raza',
    acceptedAt: '2023-07-11T09:00:00Z',
    lastLoginAt: '2026-02-20T11:00:00Z',
    isAdmin: false,
    permissions: ['view_team', 'view_reports'],
  },
  {
    id: 203,
    clientId: 2,
    name: 'Ayesha Khan',
    email: 'ayesha.khan@tameerbank.com',
    designation: 'Project Coordinator',
    status: 'rejected',
    invitedAt: '2025-11-01T10:00:00Z',
    invitedBy: 'Hira Malik',
    rejectedAt: '2025-11-05T14:00:00Z',
    isAdmin: false,
    permissions: [],
  },
  // Rain Partners users
  {
    id: 301,
    clientId: 3,
    name: 'Omar Al-Rashid',
    email: 'omar@rain.co',
    phone: '+971 50 1234567',
    designation: 'VP Engineering',
    department: 'Engineering',
    status: 'accepted',
    invitedAt: '2024-08-20T12:00:00Z',
    invitedBy: 'Hira Malik',
    acceptedAt: '2024-08-21T10:00:00Z',
    lastLoginAt: '2026-02-21T08:00:00Z',
    isAdmin: true,
    permissions: ['view_team', 'approve_leaves', 'view_reports', 'manage_users', 'view_billing'],
  },
  // Acme users - pending
  {
    id: 401,
    clientId: 4,
    name: 'Kamran Ali',
    email: 'kamran.ali@acme.com',
    phone: '+92 300 1112233',
    designation: 'Operations Head',
    department: 'Operations',
    status: 'pending',
    invitedAt: '2026-02-10T10:00:00Z',
    invitedBy: 'Hira Malik',
    isAdmin: true,
    permissions: ['view_team', 'approve_leaves', 'view_reports', 'manage_users'],
  },
];

const employeeAssignmentsDb: EmployeeAssignment[] = [
  // Nestle assignments
  {
    id: 1001,
    clientId: 1,
    employeeId: 101,
    employeeName: 'Muhammad Asnan',
    employeeEmail: 'muhammad.asnan@telerelation.com',
    employeeDesignation: 'Senior Software Engineer',
    employeeDepartment: 'Engineering',
    workingType: 'full-time',
    hoursPerWeek: 40,
    hourlyRate: 75,
    monthlyRate: 12000,
    currency: 'USD',
    startDate: '2024-02-01',
    isActive: true,
    projectName: 'Digital Transformation Phase 1',
    notes: 'Lead developer for mobile app',
    createdAt: '2024-01-28T10:00:00Z',
    updatedAt: '2026-01-15T14:00:00Z',
  },
  {
    id: 1002,
    clientId: 1,
    employeeId: 103,
    employeeName: 'Sarah Khan',
    employeeEmail: 'sarah.khan@telerelation.com',
    employeeDesignation: 'Product Designer',
    employeeDepartment: 'Design',
    workingType: 'full-time',
    hoursPerWeek: 40,
    hourlyRate: 65,
    monthlyRate: 10400,
    currency: 'USD',
    startDate: '2024-03-15',
    isActive: true,
    projectName: 'UI/UX Revamp',
    createdAt: '2024-03-10T09:00:00Z',
    updatedAt: '2025-12-01T11:00:00Z',
  },
  {
    id: 1003,
    clientId: 1,
    employeeId: 104,
    employeeName: 'Bilal Ahmed',
    employeeEmail: 'bilal.ahmed@telerelation.com',
    employeeDesignation: 'Backend Engineer',
    employeeDepartment: 'Engineering',
    workingType: 'part-time',
    hoursPerWeek: 20,
    hourlyRate: 60,
    monthlyRate: 4800,
    currency: 'USD',
    startDate: '2024-06-01',
    isActive: true,
    projectName: 'API Integration',
    createdAt: '2024-05-25T10:00:00Z',
    updatedAt: '2025-11-20T16:00:00Z',
  },
  // Tameer assignments
  {
    id: 2001,
    clientId: 2,
    employeeId: 102,
    employeeName: 'Areeb Hassan',
    employeeEmail: 'areeb.hassan@telerelation.com',
    employeeDesignation: 'Technical Lead',
    employeeDepartment: 'Engineering',
    workingType: 'full-time',
    hoursPerWeek: 40,
    hourlyRate: 95,
    monthlyRate: 15200,
    currency: 'USD',
    startDate: '2023-06-15',
    isActive: true,
    projectName: 'Core Banking Modernization',
    notes: 'Technical lead for the entire project',
    createdAt: '2023-06-10T08:00:00Z',
    updatedAt: '2026-02-01T10:00:00Z',
  },
  {
    id: 2002,
    clientId: 2,
    employeeId: 105,
    employeeName: 'Zain Ali',
    employeeEmail: 'zain.ali@telerelation.com',
    employeeDesignation: 'QA Engineer',
    employeeDepartment: 'Quality Assurance',
    workingType: 'full-time',
    hoursPerWeek: 40,
    hourlyRate: 55,
    monthlyRate: 8800,
    currency: 'USD',
    startDate: '2023-08-01',
    isActive: true,
    projectName: 'Core Banking Modernization',
    createdAt: '2023-07-25T11:00:00Z',
    updatedAt: '2025-10-15T09:00:00Z',
  },
  // Rain Partners assignments
  {
    id: 3001,
    clientId: 3,
    employeeId: 101,
    employeeName: 'Muhammad Asnan',
    employeeEmail: 'muhammad.asnan@telerelation.com',
    employeeDesignation: 'Senior Software Engineer',
    employeeDepartment: 'Engineering',
    workingType: 'hourly',
    hoursPerWeek: 10,
    hourlyRate: 80,
    monthlyRate: 3200,
    currency: 'USD',
    startDate: '2024-10-01',
    isActive: true,
    projectName: 'Crypto Wallet Integration',
    notes: 'Part-time consultation',
    createdAt: '2024-09-25T14:00:00Z',
    updatedAt: '2026-01-10T16:00:00Z',
  },
];

const availableEmployeesDb: AvailableEmployee[] = [
  { id: 101, name: 'Muhammad Asnan', email: 'muhammad.asnan@telerelation.com', designation: 'Senior Software Engineer', department: 'Engineering', currentUtilization: 85, skills: ['React', 'Node.js', 'TypeScript'] },
  { id: 102, name: 'Areeb Hassan', email: 'areeb.hassan@telerelation.com', designation: 'Technical Lead', department: 'Engineering', currentUtilization: 90, skills: ['Java', 'Spring Boot', 'Microservices'] },
  { id: 103, name: 'Sarah Khan', email: 'sarah.khan@telerelation.com', designation: 'Product Designer', department: 'Design', currentUtilization: 75, skills: ['Figma', 'UI/UX', 'Prototyping'] },
  { id: 104, name: 'Bilal Ahmed', email: 'bilal.ahmed@telerelation.com', designation: 'Backend Engineer', department: 'Engineering', currentUtilization: 60, skills: ['Python', 'Django', 'PostgreSQL'] },
  { id: 105, name: 'Zain Ali', email: 'zain.ali@telerelation.com', designation: 'QA Engineer', department: 'Quality Assurance', currentUtilization: 70, skills: ['Selenium', 'Cypress', 'API Testing'] },
  { id: 106, name: 'Ayesha Tariq', email: 'ayesha.tariq@telerelation.com', designation: 'Frontend Developer', department: 'Engineering', currentUtilization: 50, skills: ['Vue.js', 'Angular', 'CSS'] },
  { id: 107, name: 'Hassan Raza', email: 'hassan.raza@telerelation.com', designation: 'DevOps Engineer', department: 'Infrastructure', currentUtilization: 65, skills: ['AWS', 'Docker', 'Kubernetes'] },
  { id: 108, name: 'Nadia Hussain', email: 'nadia.hussain@telerelation.com', designation: 'Business Analyst', department: 'Business', currentUtilization: 40, skills: ['Requirements', 'JIRA', 'Agile'] },
];

export const mockClientManagementService = {
  // Get all clients
  async getClients(): Promise<Client[]> {
    await wait();
    return clone(clientsDb);
  },

  // Get single client
  async getClient(clientId: number): Promise<Client | null> {
    await wait();
    const client = clientsDb.find((c) => c.id === clientId);
    return client ? clone(client) : null;
  },

  // Create client
  async createClient(data: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'totalAssignedEmployees' | 'activeProjects'>): Promise<Client> {
    await wait();
    const newClient: Client = {
      ...data,
      id: Math.floor(Math.random() * 10000) + 100,
      totalAssignedEmployees: 0,
      activeProjects: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    clientsDb.push(newClient);
    return clone(newClient);
  },

  // Update client
  async updateClient(clientId: number, data: Partial<Client>): Promise<Client> {
    await wait();
    const index = clientsDb.findIndex((c) => c.id === clientId);
    if (index === -1) throw new Error('Client not found');
    
    clientsDb[index] = {
      ...clientsDb[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return clone(clientsDb[index]);
  },

  // Get client users
  async getClientUsers(clientId: number): Promise<ClientUser[]> {
    await wait();
    return clone(clientUsersDb.filter((u) => u.clientId === clientId));
  },

  // Invite client user
  async inviteClientUser(data: {
    clientId: number;
    name: string;
    email: string;
    phone?: string;
    designation: string;
    department?: string;
    isAdmin: boolean;
    permissions: string[];
    invitedBy: string;
  }): Promise<ClientUser> {
    await wait();
    
    // Check if email already exists for this client
    const existing = clientUsersDb.find((u) => u.clientId === data.clientId && u.email === data.email);
    if (existing) throw new Error('User with this email already invited');

    const newUser: ClientUser = {
      id: Math.floor(Math.random() * 10000) + 500,
      clientId: data.clientId,
      name: data.name,
      email: data.email,
      phone: data.phone,
      designation: data.designation,
      department: data.department,
      status: 'pending',
      invitedAt: new Date().toISOString(),
      invitedBy: data.invitedBy,
      isAdmin: data.isAdmin,
      permissions: data.permissions,
    };
    clientUsersDb.push(newUser);
    return clone(newUser);
  },

  // Update client user
  async updateClientUser(userId: number, data: Partial<ClientUser>): Promise<ClientUser> {
    await wait();
    const index = clientUsersDb.findIndex((u) => u.id === userId);
    if (index === -1) throw new Error('User not found');
    
    clientUsersDb[index] = { ...clientUsersDb[index], ...data };
    return clone(clientUsersDb[index]);
  },

  // Resend invite
  async resendInvite(userId: number): Promise<{ success: boolean }> {
    await wait();
    const user = clientUsersDb.find((u) => u.id === userId);
    if (!user) throw new Error('User not found');
    if (user.status !== 'pending' && user.status !== 'expired') {
      throw new Error('Cannot resend invite for this user');
    }
    user.invitedAt = new Date().toISOString();
    user.status = 'pending';
    return { success: true };
  },

  // Revoke invite / Deactivate user
  async deactivateUser(userId: number): Promise<{ success: boolean }> {
    await wait();
    const index = clientUsersDb.findIndex((u) => u.id === userId);
    if (index === -1) throw new Error('User not found');
    clientUsersDb.splice(index, 1);
    return { success: true };
  },

  // Get employee assignments for a client
  async getEmployeeAssignments(clientId: number): Promise<EmployeeAssignment[]> {
    await wait();
    return clone(employeeAssignmentsDb.filter((a) => a.clientId === clientId));
  },

  // Get available employees for assignment
  async getAvailableEmployees(): Promise<AvailableEmployee[]> {
    await wait();
    return clone(availableEmployeesDb);
  },

  // Assign employee to client
  async assignEmployee(data: {
    clientId: number;
    employeeId: number;
    workingType: WorkingType;
    hoursPerWeek: number;
    hourlyRate: number;
    startDate: string;
    endDate?: string;
    projectName?: string;
    notes?: string;
  }): Promise<EmployeeAssignment> {
    await wait();

    const employee = availableEmployeesDb.find((e) => e.id === data.employeeId);
    if (!employee) throw new Error('Employee not found');

    // Calculate monthly rate
    const monthlyRate = data.workingType === 'hourly' 
      ? data.hourlyRate * data.hoursPerWeek * 4
      : data.hourlyRate * data.hoursPerWeek * 4;

    const newAssignment: EmployeeAssignment = {
      id: Math.floor(Math.random() * 10000) + 5000,
      clientId: data.clientId,
      employeeId: data.employeeId,
      employeeName: employee.name,
      employeeEmail: employee.email,
      employeeDesignation: employee.designation,
      employeeDepartment: employee.department,
      workingType: data.workingType,
      hoursPerWeek: data.hoursPerWeek,
      hourlyRate: data.hourlyRate,
      monthlyRate,
      currency: 'USD',
      startDate: data.startDate,
      endDate: data.endDate,
      isActive: true,
      projectName: data.projectName,
      notes: data.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    employeeAssignmentsDb.push(newAssignment);

    // Update client's total assigned employees
    const client = clientsDb.find((c) => c.id === data.clientId);
    if (client) {
      client.totalAssignedEmployees = employeeAssignmentsDb.filter(
        (a) => a.clientId === data.clientId && a.isActive
      ).length;
    }

    return clone(newAssignment);
  },

  // Update employee assignment
  async updateAssignment(assignmentId: number, data: Partial<EmployeeAssignment>): Promise<EmployeeAssignment> {
    await wait();
    const index = employeeAssignmentsDb.findIndex((a) => a.id === assignmentId);
    if (index === -1) throw new Error('Assignment not found');

    // Recalculate monthly rate if rates changed
    let monthlyRate = employeeAssignmentsDb[index].monthlyRate;
    if (data.hourlyRate !== undefined || data.hoursPerWeek !== undefined) {
      const hourlyRate = data.hourlyRate ?? employeeAssignmentsDb[index].hourlyRate;
      const hoursPerWeek = data.hoursPerWeek ?? employeeAssignmentsDb[index].hoursPerWeek;
      monthlyRate = hourlyRate * hoursPerWeek * 4;
    }

    employeeAssignmentsDb[index] = {
      ...employeeAssignmentsDb[index],
      ...data,
      monthlyRate,
      updatedAt: new Date().toISOString(),
    };

    return clone(employeeAssignmentsDb[index]);
  },

  // End assignment
  async endAssignment(assignmentId: number, endDate: string): Promise<EmployeeAssignment> {
    await wait();
    const index = employeeAssignmentsDb.findIndex((a) => a.id === assignmentId);
    if (index === -1) throw new Error('Assignment not found');

    employeeAssignmentsDb[index] = {
      ...employeeAssignmentsDb[index],
      isActive: false,
      endDate,
      updatedAt: new Date().toISOString(),
    };

    // Update client's total assigned employees
    const client = clientsDb.find((c) => c.id === employeeAssignmentsDb[index].clientId);
    if (client) {
      client.totalAssignedEmployees = employeeAssignmentsDb.filter(
        (a) => a.clientId === client.id && a.isActive
      ).length;
    }

    return clone(employeeAssignmentsDb[index]);
  },

  // Get dashboard stats
  async getDashboardStats(): Promise<{
    totalClients: number;
    activeClients: number;
    totalAssignedEmployees: number;
    totalMonthlyBilling: number;
    pendingInvites: number;
  }> {
    await wait();
    return {
      totalClients: clientsDb.length,
      activeClients: clientsDb.filter((c) => c.status === 'active').length,
      totalAssignedEmployees: employeeAssignmentsDb.filter((a) => a.isActive).length,
      totalMonthlyBilling: clientsDb.reduce((sum, c) => sum + c.monthlyBillingAmount, 0),
      pendingInvites: clientUsersDb.filter((u) => u.status === 'pending').length,
    };
  },
};
