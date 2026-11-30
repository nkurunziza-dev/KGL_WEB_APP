import { useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Field, inputClass } from '@/components/ui/Field'
import { ErrorState } from '@/components/ui/Loading'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { createUser, deleteUser, fetchUser, fetchUsers, updateUser } from '@/lib/api'
import type { UserPayload, UserRecord } from '@/types'

const PAGE_SIZE = 5
const ROLES = ['director', 'manager', 'sales agent']
const BRANCHES = ['Maganjo', 'Matugga']
const STATUSES = ['active', 'inactive']

interface UserForm {
  name: string
  userName: string
  password: string
  role: string
  branch: string
  status: string
}

const emptyForm: UserForm = {
  name: '',
  userName: '',
  password: '',
  role: 'sales agent',
  branch: 'Maganjo',
  status: 'active',
}

function getUserId(user: UserRecord): string {
  return user._id ?? user.id ?? user.userName
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

function usePagination(totalItems: number) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  return { page: Math.min(page, totalPages), totalPages, setPage }
}

export function UsersPage() {
  const queryClient = useQueryClient()
  const usersQuery = useQuery({ queryKey: ['users'], queryFn: fetchUsers })

  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<UserForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [loadingUser, setLoadingUser] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const users = usersQuery.data ?? []
  const term = search.trim().toLowerCase()
  const filteredUsers = users.filter((user) =>
    [user.name, user.userName, user.role, user.branch ?? ''].some((value) =>
      value.toLowerCase().includes(term),
    ),
  )
  const pagination = usePagination(filteredUsers.length)
  const rows = filteredUsers.slice(
    (pagination.page - 1) * PAGE_SIZE,
    pagination.page * PAGE_SIZE,
  )
  const isDirector = form.role.toLowerCase() === 'director'

  function updateForm<K extends keyof UserForm>(key: K, value: UserForm[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function openNew() {
    setEditingId(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  async function handleEdit(user: UserRecord) {
    const id = getUserId(user)
    if (!id) return
    setLoadingUser(true)
    try {
      const record = await fetchUser(id)
      setForm({
        name: record.name,
        userName: record.userName,
        password: '',
        role: record.role,
        branch: record.branch ?? 'Maganjo',
        status: record.status ?? 'active',
      })
      setEditingId(id)
      setModalOpen(true)
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to load user.'))
    } finally {
      setLoadingUser(false)
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.name.trim() || !form.userName.trim()) {
      toast.error('Name and user name are required.')
      return
    }
    if (!editingId && !form.password) {
      toast.error('Password is required.')
      return
    }

    setSaving(true)
    try {
      const payload: UserPayload = {
        name: form.name.trim(),
        userName: form.userName.trim(),
        password: form.password,
        role: form.role,
        branch: form.branch,
        status: form.status,
      }
      if (payload.role.toLowerCase() === 'director') {
        delete payload.branch
      }
      if (editingId) {
        delete payload.password
        await updateUser(editingId, payload)
        toast.success('User updated successfully')
      } else {
        await createUser(payload)
        toast.success('User created successfully')
      }
      await queryClient.invalidateQueries({ queryKey: ['users'] })
      setModalOpen(false)
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to save user.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(user: UserRecord) {
    const id = getUserId(user)
    if (!id || !window.confirm('Are you sure you want to delete this user?')) return
    setDeletingId(id)
    try {
      await deleteUser(id)
      await queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('User deleted successfully')
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to delete user.'))
    } finally {
      setDeletingId(null)
    }
  }

  const columns: Column<UserRecord>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (user) => <span className="font-semibold text-slate-900">{user.name}</span>,
    },
    {
      key: 'userName',
      header: 'User Name',
      render: (user) => user.userName,
    },
    {
      key: 'role',
      header: 'Role',
      render: (user) => <span className="capitalize">{user.role}</span>,
    },
    {
      key: 'branch',
      header: 'Branch',
      render: (user) => user.branch || '—',
    },
    {
      key: 'status',
      header: 'Status',
      render: (user) =>
        user.status?.toLowerCase() === 'active' ? (
          <Badge tone="emerald">Active</Badge>
        ) : (
          <Badge tone="slate">Inactive</Badge>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      cellClassName: 'whitespace-nowrap',
      render: (user) => {
        const id = getUserId(user)
        return (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void handleEdit(user)}
              disabled={!id || loadingUser}
              aria-label={`Edit ${user.userName}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void handleDelete(user)}
              disabled={!id || deletingId === id}
              aria-label={`Delete ${user.userName}`}
            >
              <Trash2 className="h-4 w-4 text-red-600" />
            </Button>
          </div>
        )
      },
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        subtitle="Manage directors, managers and sales agents"
        actions={
          <Button type="button" onClick={openNew}>
            <Plus className="h-4 w-4" />
            New User
          </Button>
        }
      />
      {usersQuery.isError ? (
        <ErrorState message="Failed to load users." onRetry={() => void usersQuery.refetch()} />
      ) : (
        <Card
          title="User Accounts"
          bodyClassName="p-4 sm:p-5"
          actions={
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Search users"
                placeholder="Search users..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className={`${inputClass} pl-9`}
              />
            </div>
          }
        >
          <DataTable
            columns={columns}
            rows={rows}
            keyOf={getUserId}
            isLoading={usersQuery.isLoading}
            emptyMessage={term ? 'No users match your search.' : 'No users found.'}
          />
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onChange={pagination.setPage}
          />
        </Card>
      )}
      <Modal
        open={modalOpen}
        slideFrom="bottom"
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit User' : 'New User'}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" form="user-form" disabled={saving || loadingUser}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create User'}
            </Button>
          </>
        }
      >
        <form
          id="user-form"
          onSubmit={(event) => void handleSave(event)}
          className="grid gap-4 sm:grid-cols-2"
        >
          <Field label="Name" htmlFor="user-name">
            <input
              id="user-name"
              className={inputClass}
              value={form.name}
              onChange={(event) => updateForm('name', event.target.value)}
              required
            />
          </Field>
          <Field label="User Name" htmlFor="user-user-name">
            <input
              id="user-user-name"
              className={inputClass}
              value={form.userName}
              onChange={(event) => updateForm('userName', event.target.value)}
              required
            />
          </Field>
          {!editingId && (
            <Field label="Password" htmlFor="user-password">
              <input
                id="user-password"
                type="password"
                className={inputClass}
                value={form.password}
                onChange={(event) => updateForm('password', event.target.value)}
                required
              />
            </Field>
          )}
          <Field label="Role" htmlFor="user-role">
            <select
              id="user-role"
              className={inputClass}
              value={form.role}
              onChange={(event) => updateForm('role', event.target.value)}
            >
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {role === 'sales agent' ? 'Sales Agent' : role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Branch"
            htmlFor="user-branch"
            hint={isDirector ? 'Directors are not assigned to a branch.' : undefined}
          >
            <select
              id="user-branch"
              className={inputClass}
              value={form.branch}
              onChange={(event) => updateForm('branch', event.target.value)}
              disabled={isDirector}
            >
              {BRANCHES.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status" htmlFor="user-status">
            <select
              id="user-status"
              className={inputClass}
              value={form.status}
              onChange={(event) => updateForm('status', event.target.value)}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </Field>
        </form>
      </Modal>
    </div>
  )
}
