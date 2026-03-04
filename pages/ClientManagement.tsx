import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  DollarSign,
  ExternalLink,
  Mail,
  MapPin,
  MoreVertical,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { UserRole } from '../types';
import {
  mockClientManagementService,
  Client,
  ClientUser,
  EmployeeAssignment,
  AvailableEmployee,
  ClientStatus,
  InviteStatus,
  WorkingType,
} from '../services/mockClientManagementService';

interface Props {
  userRole: UserRole;
  userId: number;
}

type View = 'list' | 'detail';
type DetailTab = 'users' | 'assignments';

const statusColors: Record<ClientStatus, string> = {
  active: 'bg-emerald-100 text-emerald-800',
  inactive: 'bg-slate-100 text-slate-600',
  onboarding: 'bg-amber-100 text-amber-800',
  churned: 'bg-red-100 text-red-800',
};

const inviteStatusColors: Record<InviteStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
  expired: 'bg-slate-100 text-slate-600',
};

const workingTypeLabels: Record<WorkingType, string> = {
  'full-time': 'Full Time',
  'part-time': 'Part Time',
  hourly: 'Hourly',
  contract: 'Contract',
};

export const ClientManagement: React.FC<Props> = ({ userRole }) => {
  const [view, setView] = useState<View>('list');
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientUsers, setClientUsers] = useState<ClientUser[]>([]);
  const [assignments, setAssignments] = useState<EmployeeAssignment[]>([]);
  const [availableEmployees, setAvailableEmployees] = useState<AvailableEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ClientStatus | 'all'>('all');
  const [detailTab, setDetailTab] = useState<DetailTab>('users');
  const [stats, setStats] = useState<{
    totalClients: number;
    activeClients: number;
    totalAssignedEmployees: number;
    totalMonthlyBilling: number;
    pendingInvites: number;
  } | null>(null);

  // Modals
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState<number | null>(null);

  // Form states
  const [inviteForm, setInviteForm] = useState({
    name: '',
    email: '',
    phone: '',
    designation: '',
    department: '',
    isAdmin: false,
    permissions: [] as string[],
  });

  const [assignForm, setAssignForm] = useState({
    employeeId: 0,
    workingType: 'full-time' as WorkingType,
    hoursPerWeek: 40,
    hourlyRate: 50,
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    projectName: '',
    notes: '',
  });

  const [newClientForm, setNewClientForm] = useState({
    name: '',
    industry: '',
    website: '',
    address: '',
    city: '',
    country: '',
    status: 'onboarding' as ClientStatus,
    contractStartDate: new Date().toISOString().split('T')[0],
    monthlyBillingAmount: 0,
    currency: 'USD',
    primaryContact: { name: '', email: '', phone: '' },
    notes: '',
  });

  useEffect(() => {
    loadClients();
    loadStats();
  }, []);

  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await mockClientManagementService.getClients();
      setClients(data);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    const data = await mockClientManagementService.getDashboardStats();
    setStats(data);
  };

  const loadClientDetails = async (clientId: number) => {
    const [client, users, empAssignments, employees] = await Promise.all([
      mockClientManagementService.getClient(clientId),
      mockClientManagementService.getClientUsers(clientId),
      mockClientManagementService.getEmployeeAssignments(clientId),
      mockClientManagementService.getAvailableEmployees(),
    ]);
    setSelectedClient(client);
    setClientUsers(users);
    setAssignments(empAssignments);
    setAvailableEmployees(employees);
  };

  const handleSelectClient = async (client: Client) => {
    await loadClientDetails(client.id);
    setView('detail');
    setDetailTab('users');
  };

  const handleBack = () => {
    setView('list');
    setSelectedClient(null);
    loadStats();
  };

  const handleInviteUser = async () => {
    if (!selectedClient) return;
    try {
      await mockClientManagementService.inviteClientUser({
        clientId: selectedClient.id,
        ...inviteForm,
        invitedBy: 'Admin',
      });
      await loadClientDetails(selectedClient.id);
      setShowInviteModal(false);
      setInviteForm({
        name: '',
        email: '',
        phone: '',
        designation: '',
        department: '',
        isAdmin: false,
        permissions: [],
      });
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleResendInvite = async (userId: number) => {
    await mockClientManagementService.resendInvite(userId);
    if (selectedClient) {
      await loadClientDetails(selectedClient.id);
    }
    setActionMenuOpen(null);
  };

  const handleDeactivateUser = async (userId: number) => {
    if (!confirm('Are you sure you want to remove this user?')) return;
    await mockClientManagementService.deactivateUser(userId);
    if (selectedClient) {
      await loadClientDetails(selectedClient.id);
    }
    setActionMenuOpen(null);
  };

  const handleAssignEmployee = async () => {
    if (!selectedClient || !assignForm.employeeId) return;
    try {
      await mockClientManagementService.assignEmployee({
        clientId: selectedClient.id,
        ...assignForm,
      });
      await loadClientDetails(selectedClient.id);
      setShowAssignModal(false);
      setAssignForm({
        employeeId: 0,
        workingType: 'full-time',
        hoursPerWeek: 40,
        hourlyRate: 50,
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        projectName: '',
        notes: '',
      });
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleEndAssignment = async (assignmentId: number) => {
    if (!confirm('Are you sure you want to end this assignment?')) return;
    await mockClientManagementService.endAssignment(
      assignmentId,
      new Date().toISOString().split('T')[0]
    );
    if (selectedClient) {
      await loadClientDetails(selectedClient.id);
    }
    setActionMenuOpen(null);
  };

  const handleAddClient = async () => {
    try {
      await mockClientManagementService.createClient(newClientForm);
      await loadClients();
      await loadStats();
      setShowAddClientModal(false);
      setNewClientForm({
        name: '',
        industry: '',
        website: '',
        address: '',
        city: '',
        country: '',
        status: 'onboarding',
        contractStartDate: new Date().toISOString().split('T')[0],
        monthlyBillingAmount: 0,
        currency: 'USD',
        primaryContact: { name: '', email: '', phone: '' },
        notes: '',
      });
    } catch (error: any) {
      alert(error.message);
    }
  };

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.industry.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || client.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const permissionOptions = [
    { key: 'view_team', label: 'View Team' },
    { key: 'approve_leaves', label: 'Approve Leaves' },
    { key: 'view_reports', label: 'View Reports' },
    { key: 'manage_users', label: 'Manage Users' },
    { key: 'view_billing', label: 'View Billing' },
  ];

  const canManage = userRole === UserRole.ADMIN;

  if (!canManage) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Building2 size={48} className="text-slate-300 mb-4" />
        <h2 className="text-xl font-bold text-slate-700 mb-2">Access Restricted</h2>
        <p className="text-slate-500">Only Super Admins can access Client Management.</p>
      </div>
    );
  }

  // Client List View
  if (view === 'list') {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Client Management</h1>
            <p className="text-sm text-slate-500 mt-1">Manage client organizations, users, and resource assignments</p>
          </div>
          <button
            onClick={() => setShowAddClientModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#002B5C] text-white rounded-lg hover:bg-[#001a3a] transition-colors font-semibold text-sm"
          >
            <Plus size={16} />
            Add Client
          </button>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs text-slate-500 font-medium">Total Clients</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalClients}</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs text-slate-500 font-medium">Active</p>
              <p className="text-2xl font-bold text-emerald-600">{stats.activeClients}</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs text-slate-500 font-medium">Assigned Resources</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalAssignedEmployees}</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs text-slate-500 font-medium">Monthly Billing</p>
              <p className="text-2xl font-bold text-slate-900">${stats.totalMonthlyBilling.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs text-slate-500 font-medium">Pending Invites</p>
              <p className="text-2xl font-bold text-amber-600">{stats.pendingInvites}</p>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search clients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ClientStatus | 'all')}
            className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="onboarding">Onboarding</option>
            <option value="inactive">Inactive</option>
            <option value="churned">Churned</option>
          </select>
        </div>

        {/* Client Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#002B5C]" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                onClick={() => handleSelectClient(client)}
                className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-lg hover:border-slate-300 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {client.logo ? (
                      <img
                        src={client.logo}
                        alt={client.name}
                        className="w-12 h-12 rounded-lg object-contain bg-slate-50 p-1"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center">
                        <Building2 size={24} className="text-slate-400" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-slate-900 group-hover:text-[#002B5C] transition-colors">
                        {client.name}
                      </h3>
                      <p className="text-xs text-slate-500">{client.industry}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${statusColors[client.status]}`}>
                    {client.status}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-600">
                    <MapPin size={14} className="text-slate-400" />
                    {client.city}, {client.country}
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Users size={14} className="text-slate-400" />
                    {client.totalAssignedEmployees} resources assigned
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <DollarSign size={14} className="text-slate-400" />
                    ${client.monthlyBillingAmount.toLocaleString()}/month
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xs text-slate-500">
                    Contact: {client.primaryContact.name}
                  </div>
                  <ChevronRight size={16} className="text-slate-400 group-hover:text-[#002B5C] transition-colors" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Client Modal */}
        {showAddClientModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">Add New Client</h2>
                  <button onClick={() => setShowAddClientModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X size={20} />
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Company Name *</label>
                    <input
                      type="text"
                      value={newClientForm.name}
                      onChange={(e) => setNewClientForm({ ...newClientForm, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                      placeholder="e.g., Nestle Pakistan"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Industry *</label>
                    <input
                      type="text"
                      value={newClientForm.industry}
                      onChange={(e) => setNewClientForm({ ...newClientForm, industry: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                      placeholder="e.g., FMCG / Food & Beverage"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Website</label>
                    <input
                      type="url"
                      value={newClientForm.website}
                      onChange={(e) => setNewClientForm({ ...newClientForm, website: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                      placeholder="https://www.example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Contract Start Date *</label>
                    <input
                      type="date"
                      value={newClientForm.contractStartDate}
                      onChange={(e) => setNewClientForm({ ...newClientForm, contractStartDate: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={newClientForm.address}
                    onChange={(e) => setNewClientForm({ ...newClientForm, address: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                    placeholder="Street address"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">City *</label>
                    <input
                      type="text"
                      value={newClientForm.city}
                      onChange={(e) => setNewClientForm({ ...newClientForm, city: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                      placeholder="City"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Country *</label>
                    <input
                      type="text"
                      value={newClientForm.country}
                      onChange={(e) => setNewClientForm({ ...newClientForm, country: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                      placeholder="Country"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 mt-4">
                  <h3 className="font-semibold text-slate-900 mb-3">Primary Contact</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Name *</label>
                      <input
                        type="text"
                        value={newClientForm.primaryContact.name}
                        onChange={(e) =>
                          setNewClientForm({
                            ...newClientForm,
                            primaryContact: { ...newClientForm.primaryContact, name: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
                      <input
                        type="email"
                        value={newClientForm.primaryContact.email}
                        onChange={(e) =>
                          setNewClientForm({
                            ...newClientForm,
                            primaryContact: { ...newClientForm.primaryContact, email: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Phone *</label>
                      <input
                        type="tel"
                        value={newClientForm.primaryContact.phone}
                        onChange={(e) =>
                          setNewClientForm({
                            ...newClientForm,
                            primaryContact: { ...newClientForm.primaryContact, phone: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Notes</label>
                  <textarea
                    value={newClientForm.notes}
                    onChange={(e) => setNewClientForm({ ...newClientForm, notes: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                    placeholder="Additional notes..."
                  />
                </div>
              </div>
              <div className="p-6 border-t border-slate-100 flex justify-end gap-3">
                <button
                  onClick={() => setShowAddClientModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddClient}
                  disabled={!newClientForm.name || !newClientForm.industry || !newClientForm.primaryContact.email}
                  className="px-4 py-2 bg-[#002B5C] text-white rounded-lg text-sm font-semibold hover:bg-[#001a3a] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Client
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Client Detail View
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleBack}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} className="text-slate-600" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            {selectedClient?.logo ? (
              <img
                src={selectedClient.logo}
                alt={selectedClient.name}
                className="w-10 h-10 rounded-lg object-contain bg-slate-50 p-1"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <Building2 size={20} className="text-slate-400" />
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold text-slate-900">{selectedClient?.name}</h1>
              <p className="text-sm text-slate-500">{selectedClient?.industry}</p>
            </div>
            <span className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${statusColors[selectedClient?.status || 'active']}`}>
              {selectedClient?.status}
            </span>
          </div>
        </div>
        {selectedClient?.website && (
          <a
            href={selectedClient.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-[#002B5C] hover:underline"
          >
            <ExternalLink size={14} />
            Website
          </a>
        )}
      </div>

      {/* Client Info Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-500 mb-2">
            <MapPin size={14} />
            <span className="text-xs font-medium">Location</span>
          </div>
          <p className="text-sm font-semibold text-slate-900">{selectedClient?.city}, {selectedClient?.country}</p>
          <p className="text-xs text-slate-500">{selectedClient?.address}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-500 mb-2">
            <User size={14} />
            <span className="text-xs font-medium">Primary Contact</span>
          </div>
          <p className="text-sm font-semibold text-slate-900">{selectedClient?.primaryContact.name}</p>
          <p className="text-xs text-slate-500">{selectedClient?.primaryContact.email}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-500 mb-2">
            <Calendar size={14} />
            <span className="text-xs font-medium">Contract Period</span>
          </div>
          <p className="text-sm font-semibold text-slate-900">
            {selectedClient?.contractStartDate && new Date(selectedClient.contractStartDate).toLocaleDateString()}
          </p>
          <p className="text-xs text-slate-500">
            {selectedClient?.contractEndDate ? `Until ${new Date(selectedClient.contractEndDate).toLocaleDateString()}` : 'Ongoing'}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-500 mb-2">
            <DollarSign size={14} />
            <span className="text-xs font-medium">Monthly Billing</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">${selectedClient?.monthlyBillingAmount.toLocaleString()}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="flex gap-6">
          <button
            onClick={() => setDetailTab('users')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
              detailTab === 'users'
                ? 'border-[#002B5C] text-[#002B5C]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <Users size={16} />
              Client Users ({clientUsers.length})
            </div>
          </button>
          <button
            onClick={() => setDetailTab('assignments')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
              detailTab === 'assignments'
                ? 'border-[#002B5C] text-[#002B5C]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <UserPlus size={16} />
              Employee Assignments ({assignments.filter((a) => a.isActive).length})
            </div>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {detailTab === 'users' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Client Portal Users</h2>
            <button
              onClick={() => setShowInviteModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#002B5C] text-white rounded-lg hover:bg-[#001a3a] transition-colors font-semibold text-sm"
            >
              <Send size={16} />
              Invite User
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">User</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Invited</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Last Login</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clientUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
                          <User size={14} className="text-slate-500" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-slate-900">{user.designation}</p>
                      {user.isAdmin && (
                        <span className="text-xs bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded font-medium">
                          Admin
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${inviteStatusColors[user.status]}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {new Date(user.invitedAt).toLocaleDateString()}
                      <p className="text-xs text-slate-400">by {user.invitedBy}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="relative">
                        <button
                          onClick={() => setActionMenuOpen(actionMenuOpen === user.id ? null : user.id)}
                          className="p-1 hover:bg-slate-100 rounded"
                        >
                          <MoreVertical size={16} className="text-slate-400" />
                        </button>
                        {actionMenuOpen === user.id && (
                          <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-10 w-40">
                            {(user.status === 'pending' || user.status === 'expired') && (
                              <button
                                onClick={() => handleResendInvite(user.id)}
                                className="w-full px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2"
                              >
                                <RefreshCw size={14} />
                                Resend Invite
                              </button>
                            )}
                            <button
                              onClick={() => handleDeactivateUser(user.id)}
                              className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                            >
                              <Trash2 size={14} />
                              Remove User
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {clientUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500 text-sm">
                      No users invited yet. Click "Invite User" to add client representatives.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {detailTab === 'assignments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Employee Assignments</h2>
            <button
              onClick={() => setShowAssignModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#002B5C] text-white rounded-lg hover:bg-[#001a3a] transition-colors font-semibold text-sm"
            >
              <Plus size={16} />
              Assign Employee
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Employee</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Hours/Week</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Rate</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Project</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assignments.map((assignment) => (
                  <tr key={assignment.id} className={`hover:bg-slate-50 ${!assignment.isActive ? 'opacity-50' : ''}`}>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{assignment.employeeName}</p>
                        <p className="text-xs text-slate-500">{assignment.employeeDesignation}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-900">{workingTypeLabels[assignment.workingType]}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-sm text-slate-900">
                        <Clock size={14} className="text-slate-400" />
                        {assignment.hoursPerWeek}h
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-slate-900">${assignment.hourlyRate}/hr</p>
                      <p className="text-xs text-slate-500">${assignment.monthlyRate.toLocaleString()}/mo</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {assignment.projectName || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${assignment.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                        {assignment.isActive ? 'Active' : 'Ended'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {assignment.isActive && (
                        <div className="relative">
                          <button
                            onClick={() => setActionMenuOpen(actionMenuOpen === assignment.id ? null : assignment.id)}
                            className="p-1 hover:bg-slate-100 rounded"
                          >
                            <MoreVertical size={16} className="text-slate-400" />
                          </button>
                          {actionMenuOpen === assignment.id && (
                            <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-10 w-40">
                              <button
                                onClick={() => handleEndAssignment(assignment.id)}
                                className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                              >
                                <X size={14} />
                                End Assignment
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {assignments.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500 text-sm">
                      No employees assigned yet. Click "Assign Employee" to allocate resources.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invite User Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg">
            <div className="p-6 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Invite Client User</h2>
                <button onClick={() => setShowInviteModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={20} />
                </button>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                Send an invitation to access the client portal
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={inviteForm.name}
                    onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
                  <input
                    type="email"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={inviteForm.phone}
                    onChange={(e) => setInviteForm({ ...inviteForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Designation *</label>
                  <input
                    type="text"
                    value={inviteForm.designation}
                    onChange={(e) => setInviteForm({ ...inviteForm, designation: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={inviteForm.department}
                  onChange={(e) => setInviteForm({ ...inviteForm, department: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                />
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => setShowInviteModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleInviteUser}
                disabled={!inviteForm.name || !inviteForm.email || !inviteForm.designation}
                className="flex items-center gap-2 px-4 py-2 bg-[#002B5C] text-white rounded-lg text-sm font-semibold hover:bg-[#001a3a] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Mail size={16} />
                Send Invitation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Employee Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg">
            <div className="p-6 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Assign Employee</h2>
                <button onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={20} />
                </button>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                Allocate a team member to {selectedClient?.name}
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Select Employee *</label>
                <select
                  value={assignForm.employeeId}
                  onChange={(e) => setAssignForm({ ...assignForm, employeeId: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                >
                  <option value={0}>Choose an employee...</option>
                  {availableEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} - {emp.designation} ({emp.currentUtilization}% utilized)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Working Type *</label>
                  <select
                    value={assignForm.workingType}
                    onChange={(e) => setAssignForm({ ...assignForm, workingType: e.target.value as WorkingType })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                  >
                    <option value="full-time">Full Time</option>
                    <option value="part-time">Part Time</option>
                    <option value="hourly">Hourly</option>
                    <option value="contract">Contract</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Hours/Week *</label>
                  <input
                    type="number"
                    value={assignForm.hoursPerWeek}
                    onChange={(e) => setAssignForm({ ...assignForm, hoursPerWeek: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                    min={1}
                    max={60}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Hourly Rate (USD) *</label>
                  <input
                    type="number"
                    value={assignForm.hourlyRate}
                    onChange={(e) => setAssignForm({ ...assignForm, hourlyRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                    min={1}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Start Date *</label>
                  <input
                    type="date"
                    value={assignForm.startDate}
                    onChange={(e) => setAssignForm({ ...assignForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Project Name</label>
                <input
                  type="text"
                  value={assignForm.projectName}
                  onChange={(e) => setAssignForm({ ...assignForm, projectName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                  placeholder="e.g., Core Banking Modernization"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Notes</label>
                <textarea
                  value={assignForm.notes}
                  onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5C]/20"
                  placeholder="Additional notes..."
                />
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-1">Estimated Monthly Cost</p>
                <p className="text-xl font-bold text-slate-900">
                  ${(assignForm.hourlyRate * assignForm.hoursPerWeek * 4).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => setShowAssignModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignEmployee}
                disabled={!assignForm.employeeId || !assignForm.startDate}
                className="flex items-center gap-2 px-4 py-2 bg-[#002B5C] text-white rounded-lg text-sm font-semibold hover:bg-[#001a3a] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check size={16} />
                Assign Employee
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
