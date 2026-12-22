
import { useCallback, useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { LockKeyhole } from 'lucide-react'

import AdminSidebar from '../admin/AdminSidebar'
import AdminHeader from '../admin/AdminHeader'
import { supabase } from '../../lib/supabase'

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [status, setStatus] = useState('checking')
  const [userEmail, setUserEmail] = useState('')
  const [mustChangePassword, setMustChangePassword] = useState(false)

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  const verifySession = useCallback(async (session) => {
    if (!session?.user) {
      setUserEmail('')
      setMustChangePassword(false)
      setStatus('signedOut')
      return
    }

    setStatus('checking')

    const { data, error } = await supabase
      .from('admin_users')
      .select('must_change_password')
      .eq('user_id', session.user.id)
      .maybeSingle()

    if (error) {
      console.error('Gagal memeriksa akses admin:', error)
      setStatus('error')
      return
    }

    if (!data) {
      setUserEmail('')
      setStatus('forbidden')
      return
    }

    setUserEmail(session.user.email || '')
    setMustChangePassword(data.must_change_password)
    setStatus('authorized')
  }, [])

  useEffect(() => {
    let mounted = true

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (!mounted) return

      if (error) {
        setStatus('error')
        return
      }

      await verifySession(data.session)
    }

    checkSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return

      if (event === 'SIGNED_OUT') {
        setUserEmail('')
        setMustChangePassword(false)
        setStatus('signedOut')
        return
      }

      if (['SIGNED_IN', 'TOKEN_REFRESHED', 'USER_UPDATED'].includes(event)) {
        Promise.resolve().then(() => {
          if (mounted) verifySession(session)
        })
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [verifySession])

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPasswordError('')

    if (newPassword.length < 8) {
      setPasswordError('Password minimal 8 karakter.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi password tidak cocok.')
      return
    }

    setSaving(true)

    try {
      const { error: authError } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (authError) throw authError

      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError

      const { error: updateError } = await supabase
        .from('admin_users')
        .update({
          must_change_password: false,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userData.user.id)

      if (updateError) throw updateError

      setMustChangePassword(false)
      setNewPassword('')
      setConfirmPassword('')
    } catch (error) {
      setPasswordError(error.message || 'Gagal mengganti password.')
    } finally {
      setSaving(false)
    }
  }

  if (status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F5F5]">
        <p className="text-sm text-gray-500">
          Memeriksa akses administrator...
        </p>
      </div>
    )
  }

  if (status === 'signedOut') {
    return <Navigate to="/admin/login" replace />
  }

  if (status === 'forbidden') {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{
          message: 'Akun ini tidak memiliki akses administrator.',
        }}
      />
    )
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F5F5F5]">
        <p className="text-sm text-red-600">
          Gagal memverifikasi akses administrator.
        </p>

        <button
          onClick={() => window.location.reload()}
          className="text-sm font-medium underline"
        >
          Coba lagi
        </button>
      </div>
    )
  }

  return (
    <div className="admin-panel min-h-screen bg-[#F5F5F5]">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userEmail={userEmail}
      />

      <div className="min-h-screen lg:pl-[260px]">
        <AdminHeader
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="min-h-[calc(100vh-76px)] p-5 md:p-8">
          <Outlet />
        </main>
      </div>

      {mustChangePassword && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-7 shadow-xl">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
              <LockKeyhole size={22} className="text-black" />
            </div>

            <h2 className="text-xl font-semibold text-black">
              Ganti Password Anda
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Anda masih menggunakan password awal. Silakan buat password
              baru sebelum menggunakan dashboard DEROJAH.
            </p>

            {passwordError && (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {passwordError}
              </div>
            )}

            <form
              onSubmit={handleChangePassword}
              className="mt-6 space-y-4"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Password Baru
                </label>

                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  autoComplete="new-password"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
                  required
                  minLength={8}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Konfirmasi Password
                </label>

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password baru"
                  autoComplete="new-password"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-lg bg-black py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : 'Simpan Password Baru'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminLayout
