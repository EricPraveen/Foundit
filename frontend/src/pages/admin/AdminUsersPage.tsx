import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  Eye,
  Shield,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import {
  useAdminUsers,
  UpdateUserStatusModal,
  UpdateUserRoleModal,
} from '@/features/admin';
import type { AdminUserResponse, AdminUserFilterParams } from '@/features/admin';
import type { UserRole, UserStatus } from '@/types/auth';
import { formatDate } from '@/lib/utils/formatters';
import { ROUTES } from '@/routes/paths';

export const AdminUsersPage: React.FC = () => {
  const [filters, setFilters] = useState<AdminUserFilterParams>({
    page: 0,
    size: 15,
    sort: 'createdAt,desc',
  });
  const [searchInput, setSearchInput] = useState('');

  const [selectedUserForStatus, setSelectedUserForStatus] =
    useState<AdminUserResponse | null>(null);
  const [selectedUserForRole, setSelectedUserForRole] =
    useState<AdminUserResponse | null>(null);

  const { data: pageData, isLoading, isError, error, isFetching } = useAdminUsers(filters);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters((prev) => ({
      ...prev,
      query: searchInput.trim() || undefined,
      page: 0,
    }));
  };

  const handleRoleFilterChange = (role: string) => {
    setFilters((prev) => ({
      ...prev,
      role: role ? (role as UserRole) : undefined,
      page: 0,
    }));
  };

  const handleStatusFilterChange = (status: string) => {
    setFilters((prev) => ({
      ...prev,
      status: status ? (status as UserStatus) : undefined,
      page: 0,
    }));
  };

  const handlePageChange = (newPage: number) => {
    setFilters((prev) => ({
      ...prev,
      page: newPage,
    }));
  };

  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'danger';
      case 'SECURITY_OFFICER':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusBadgeVariant = (status: UserStatus) => {
    switch (status) {
      case 'ACTIVE':
        return 'success';
      case 'SUSPENDED':
        return 'danger';
      default:
        return 'warning';
    }
  };

  return (
    <PageContainer>
      {/* Editorial Header */}
      <div className="pb-6 mb-6 border-b border-[var(--border-subtle)] flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <Users className="h-5 w-5 text-[var(--accent-orange)]" />
            <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)] font-semibold">
              Administration
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
            User Governance
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Inspect platform accounts, enforce university security policies, manage account status, and govern roles.
          </p>
        </div>

        <Link to={ROUTES.ADMIN.OFFICERS}>
          <Button variant="outline" size="sm">
            <Shield className="mr-2 h-4 w-4" />
            Security Officers Desk
          </Button>
        </Link>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="mb-6 rounded-[20px] bg-[var(--bg-elevated)] p-5 border border-[var(--border-subtle)] space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
            <Input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, university email, or index number..."
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="primary" disabled={isFetching}>
            Search
          </Button>
          {(filters.query || filters.role || filters.status) && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearchInput('');
                setFilters({ page: 0, size: 15, sort: 'createdAt,desc' });
              }}
            >
              Reset Filters
            </Button>
          )}
        </form>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 pt-3 border-t border-[var(--border-subtle)] text-sm">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[var(--text-secondary)] shrink-0" />
            <span className="text-xs font-semibold uppercase text-[var(--text-secondary)] shrink-0">Role:</span>
            <select
              value={filters.role || ''}
              onChange={(e) => handleRoleFilterChange(e.target.value)}
              className="flex-1 sm:flex-none rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-campus-600"
            >
              <option value="">All Roles</option>
              <option value="STUDENT">STUDENT</option>
              <option value="SECURITY_OFFICER">SECURITY_OFFICER</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase text-[var(--text-secondary)] shrink-0">Status:</span>
            <select
              value={filters.status || ''}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="flex-1 sm:flex-none rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-campus-600"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="SUSPENDED">SUSPENDED</option>
            </select>
          </div>
        </div>
      </div>

      {isError && (
        <Alert variant="danger" title="Error Loading Users" className="mb-6">
          {error || 'Failed to retrieve users list.'}
        </Alert>
      )}

      {/* Users Table */}
      <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[var(--border-subtle)] text-sm">
            <thead className="bg-[var(--bg-secondary)]/70 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <tr>
                <th scope="col" className="px-4 py-3 text-left">User</th>
                <th scope="col" className="px-4 py-3 text-left">Role</th>
                <th scope="col" className="px-4 py-3 text-left">Status</th>
                <th scope="col" className="px-4 py-3 text-left">Registered</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-4 py-3">
                      <div className="h-5 bg-[var(--bg-secondary)] rounded w-full" />
                    </td>
                  </tr>
                ))
              ) : pageData?.content && pageData.content.length > 0 ? (
                pageData.content.map((u: AdminUserResponse) => (
                  <tr key={u.id} className="hover:bg-[var(--bg-secondary)] transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-[var(--text-primary)]">{u.fullName}</div>
                      <div className="text-xs text-[var(--text-secondary)] font-mono">{u.email}</div>
                      {u.badgeNumber && (
                        <div className="text-[11px] text-blue-600 font-mono mt-0.5">
                          Badge: {u.badgeNumber}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge variant={getRoleBadgeVariant(u.role)}>
                        {u.role}
                      </Badge>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge variant={getStatusBadgeVariant(u.status)}>
                        {u.status}
                      </Badge>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap text-xs text-[var(--text-secondary)]">
                      {formatDate(u.createdAt)}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap text-right space-x-1">
                      <Link to={`/admin/users/${u.id}`}>
                        <Button variant="ghost" size="sm" title="View Profile">
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                      </Link>

                      <Button
                        variant="ghost"
                        size="sm"
                        title="Change Account Status"
                        onClick={() => setSelectedUserForStatus(u)}
                      >
                        <UserCheck className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        title="Change Role"
                        onClick={() => setSelectedUserForRole(u)}
                      >
                        <ShieldAlert className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[var(--text-secondary)]">
                    <XCircle className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                    No users found matching query and filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {pageData && pageData.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 py-3 bg-[var(--bg-secondary)]/70 text-xs">
            <span className="text-[var(--text-secondary)]">
              Showing page <span className="font-semibold">{pageData.number + 1}</span> of{' '}
              <span className="font-semibold">{pageData.totalPages}</span> ({pageData.totalElements} users)
            </span>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pageData.number - 1)}
                disabled={pageData.first || isFetching}
              >
                <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pageData.number + 1)}
                disabled={pageData.last || isFetching}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Status & Role Modals */}
      <UpdateUserStatusModal
        isOpen={!!selectedUserForStatus}
        onClose={() => setSelectedUserForStatus(null)}
        user={selectedUserForStatus}
      />

      <UpdateUserRoleModal
        isOpen={!!selectedUserForRole}
        onClose={() => setSelectedUserForRole(null)}
        user={selectedUserForRole}
      />
    </PageContainer>
  );
};

export default AdminUsersPage;
