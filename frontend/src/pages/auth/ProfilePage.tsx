import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { User, Lock, Save } from 'lucide-react'
import { authApi } from '../../api'
import { useAuth } from '../../contexts/AuthContext'
import { PageHeader, Spinner } from '../../components/common'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [profileLoading, setProfileLoading] = useState(false)
  const [pwLoading, setPwLoading] = useState(false)

  const profileForm = useForm({ defaultValues: { fullName: user?.fullName || '', email: user?.email || '' } })
  const pwForm = useForm<{ currentPassword: string; newPassword: string; confirmPassword: string }>()

  const onProfile = async (data: { fullName: string; email: string }) => {
    setProfileLoading(true)
    try {
      await authApi.updateProfile(data)
      await refreshUser()
      toast.success('Profile updated')
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Update failed')
    } finally {
      setProfileLoading(false)
    }
  }

  const onPassword = async (data: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    setPwLoading(true)
    try {
      await authApi.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword })
      pwForm.reset()
      toast.success('Password changed successfully')
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to change password')
    } finally {
      setPwLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="Profile" subtitle="Manage your account settings" />

      {/* Profile Info */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
            <User size={20} className="text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">Personal Information</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Username: <span className="font-mono">{user?.username}</span></p>
          </div>
        </div>
        <form onSubmit={profileForm.handleSubmit(onProfile)} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input
              {...profileForm.register('fullName', { required: 'Required' })}
              className="input"
            />
            {profileForm.formState.errors.fullName && (
              <p className="text-xs text-red-500 mt-1">{profileForm.formState.errors.fullName.message}</p>
            )}
          </div>
          <div>
            <label className="label">Email</label>
            <input
              {...profileForm.register('email', {
                required: 'Required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' }
              })}
              type="email"
              className="input"
            />
            {profileForm.formState.errors.email && (
              <p className="text-xs text-red-500 mt-1">{profileForm.formState.errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="label">Role</label>
            <input value={user?.role || ''} disabled className="input opacity-60 cursor-not-allowed" />
          </div>
          <button type="submit" disabled={profileLoading} className="btn-primary">
            {profileLoading ? <><Spinner size={16} /> Saving…</> : <><Save size={16} /> Save Changes</>}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center">
            <Lock size={20} className="text-yellow-600 dark:text-yellow-400" />
          </div>
          <h2 className="font-semibold text-gray-900 dark:text-white">Change Password</h2>
        </div>
        <form onSubmit={pwForm.handleSubmit(onPassword)} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input
              {...pwForm.register('currentPassword', { required: 'Required' })}
              type="password" className="input"
            />
          </div>
          <div>
            <label className="label">New Password</label>
            <input
              {...pwForm.register('newPassword', { required: 'Required', minLength: { value: 6, message: 'At least 6 characters' } })}
              type="password" className="input"
            />
            {pwForm.formState.errors.newPassword && (
              <p className="text-xs text-red-500 mt-1">{pwForm.formState.errors.newPassword.message}</p>
            )}
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input
              {...pwForm.register('confirmPassword', { required: 'Required' })}
              type="password" className="input"
            />
          </div>
          <button type="submit" disabled={pwLoading} className="btn-primary">
            {pwLoading ? <><Spinner size={16} /> Updating…</> : <><Lock size={16} /> Change Password</>}
          </button>
        </form>
      </div>
    </div>
  )
}
