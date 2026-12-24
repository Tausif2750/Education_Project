import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Camera, LockKeyhole, UserRound } from 'lucide-react'
import { z } from 'zod'
import { useAuth } from '../../auth/AuthContext'
import Button from '../ui/Button'
import Card from '../ui/Card'
import { usePersistentData } from '../../hooks/usePersistentData'
import { apiRequest } from '../../services/api'

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
  phone: z.string().trim().regex(/^\+?[0-9\s-]{7,15}$/, 'Enter a valid phone number'),
  address: z.string().trim().min(5, 'Address must be at least 5 characters'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(6, 'Enter your current password'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

function ProfileManagement({ role }) {
  const { user, token, updateUser } = useAuth()
  const storageKey = `edumanage-profile-${role.toLowerCase()}`
  const [savedProfile, setSavedProfile] = usePersistentData(storageKey, null)
  const [photo, setPhoto] = useState('')
  const currentPhoto = photo || savedProfile?.photo || ''
  const [photoError, setPhotoError] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: savedProfile || {
      fullName: user?.name || '',
      email: user?.email || '',
      phone: '',
      address: '',
      dateOfBirth: '',
    },
  })

  useEffect(() => {
    if (!savedProfile) return
    reset(savedProfile)
  }, [reset, savedProfile])

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
  } = useForm({
    resolver: zodResolver(passwordSchema),
  })

  const handlePhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please select an image file.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('Image must be smaller than 2 MB.')
      return
    }
    setPhotoError('')
    const reader = new FileReader()
    reader.onload = () => setPhoto(String(reader.result))
    reader.readAsDataURL(file)
  }

  const saveProfile = async (values) => {
    try {
      const profile = { ...values, photo: currentPhoto }
      setSavedProfile(profile)
      await updateUser({
        name: values.fullName,
        email: values.email,
        phone: values.phone,
        profile: { address: values.address, dateOfBirth: values.dateOfBirth, photo: currentPhoto },
      })
      toast.success('Profile changes saved successfully.')
    } catch {
      toast.error('Unable to save the profile.')
    }
  }

  const changePassword = async (values) => {
    try {
      await apiRequest('/auth/password', {
        token,
        method: 'PATCH',
        body: { currentPassword: values.currentPassword, newPassword: values.newPassword },
      })
      resetPassword()
      toast.success('Password changed successfully.')
    } catch (error) {
      toast.error(error.message || 'Unable to change the password.')
    }
  }

  return (
    <div className="-mx-4 -my-10 sm:-mx-6 lg:-mx-8">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <header>
          <p className="text-sm font-bold text-brand-600">{role} Profile</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">Profile Management</h1>
          <p className="mt-2 text-sm text-slate-500">
            Update your personal information and account security.
          </p>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
          <Card className="h-fit text-center">
            <div className="relative mx-auto size-32">
              {currentPhoto ? (
                <img src={currentPhoto} alt="Profile preview" className="size-32 rounded-full object-cover ring-4 ring-brand-50" />
              ) : (
                <span className="grid size-32 place-items-center rounded-full bg-brand-50 text-brand-700 ring-4 ring-brand-100">
                  <UserRound size={52} aria-hidden="true" />
                </span>
              )}
              <label
                htmlFor="profile-photo"
                className="absolute bottom-0 right-0 grid size-10 cursor-pointer place-items-center rounded-full border-4 border-white bg-brand-600 text-white shadow-sm"
                aria-label="Choose profile photo"
              >
                <Camera size={17} aria-hidden="true" />
              </label>
              <input id="profile-photo" type="file" accept="image/*" onChange={handlePhoto} className="sr-only" />
            </div>
            {photoError && <p className="mt-3 text-xs text-red-600">{photoError}</p>}
            <h2 className="mt-4 font-bold text-slate-900">{savedProfile?.fullName || user?.name || `${role} User`}</h2>
            <p className="mt-1 text-sm text-slate-500">{role}</p>
          </Card>

          <div className="space-y-6">
            <Card>
              <h2 className="text-lg font-bold text-slate-900">Personal information</h2>
              <form onSubmit={handleSubmit(saveProfile)} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
                {[
                  ['fullName', 'Full name', 'text', 'Alex Morgan'],
                  ['email', 'Email', 'email', 'alex@example.com'],
                  ['phone', 'Phone number', 'tel', '+1 555 123 4567'],
                  ['dateOfBirth', 'Date of birth', 'date', ''],
                ].map(([name, label, type, placeholder]) => (
                  <div key={name} className="space-y-1.5">
                    <label htmlFor={name} className="block text-sm font-semibold text-slate-700">{label}</label>
                    <input
                      id={name}
                      type={type}
                      placeholder={placeholder}
                      className={`control ${errors[name] ? 'control-error' : ''}`}
                      {...register(name)}
                    />
                    {errors[name] && <p className="text-xs text-red-600">{errors[name].message}</p>}
                  </div>
                ))}
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="address" className="block text-sm font-semibold text-slate-700">Address</label>
                  <textarea
                    id="address"
                    rows="3"
                    className={`control min-h-24 resize-y ${errors.address ? 'control-error' : ''}`}
                    placeholder="Enter your address"
                    {...register('address')}
                  />
                  {errors.address && <p className="text-xs text-red-600">{errors.address.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Save changes'}
                  </Button>
                </div>
              </form>
            </Card>

            <Card>
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-brand-50 text-brand-700">
                  <LockKeyhole size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Change password</h2>
                  <p className="text-sm text-slate-500">Use a strong password with at least 8 characters.</p>
                </div>
              </div>
              <form onSubmit={handlePasswordSubmit(changePassword)} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
                {[
                  ['currentPassword', 'Current password'],
                  ['newPassword', 'New password'],
                  ['confirmPassword', 'Confirm new password'],
                ].map(([name, label]) => (
                  <div key={name} className="space-y-1.5">
                    <label htmlFor={name} className="block text-sm font-semibold text-slate-700">{label}</label>
                    <input
                      id={name}
                      type="password"
                      className={`control ${passwordErrors[name] ? 'control-error' : ''}`}
                      {...registerPassword(name)}
                    />
                    {passwordErrors[name] && <p className="text-xs text-red-600">{passwordErrors[name].message}</p>}
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <Button type="submit" variant="secondary" disabled={isPasswordSubmitting}>
                    Update password
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileManagement
