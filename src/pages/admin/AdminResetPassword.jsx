
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { LockKeyhole } from 'lucide-react'

function AdminResetPassword() {
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState('')
  const [hasRecoverySession, setHasRecoverySession] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    let mounted = true

    const currentUrl = new URL(window.location.href)
    const hashParams = new URLSearchParams(
      currentUrl.hash.replace(/^#/, '')
    )

    const hasRecoveryMarker =
      hashParams.get('type') === 'recovery' ||
      currentUrl.searchParams.has('code')

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return

      if (event === 'PASSWORD_RECOVERY' && session) {
        setHasRecoverySession(true)
        setError('')
        setChecking(false)
      } else if (event === 'SIGNED_OUT') {
        setHasRecoverySession(false)
      }
    })

    const checkSession = async () => {
      try {
        const { data, error: sessionError } =
          await supabase.auth.getSession()

        if (!mounted) return

        if (sessionError) {
          setError(sessionError.message)
          setChecking(false)
          return
        }

        if (data.session && hasRecoveryMarker) {
          setHasRecoverySession(true)
          setChecking(false)
          return
        }

        if (!data.session) {
          setError(
            'Sesi pemulihan tidak ditemukan atau sudah kedaluwarsa. Silakan minta tautan pemulihan baru.'
          )
        } else {
          setError(
            'Silakan buka tautan pemulihan password terbaru dari email Anda.'
          )
        }

        setChecking(false)
      } catch {
        if (!mounted) return

        setError('Gagal memeriksa sesi pemulihan. Silakan coba kembali.')
        setChecking(false)
      }
    }

    checkSession()

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!hasRecoverySession) {
      setError('Sesi pemulihan tidak valid. Silakan minta tautan baru.')
      return
    }

    if (password.length < 8) {
      setError('Password minimal 8 karakter.')
      return
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.')
      return
    }

    setLoading(true)

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError || !data.session) {
        setHasRecoverySession(false)
        setError('Sesi pemulihan sudah tidak berlaku. Silakan minta tautan baru.')
        return
      }

      const { error: updateError } =
        await supabase.auth.updateUser({ password })

      if (updateError) {
        setError(updateError.message)
        return
      }

      setSuccess(true)
    } catch {
      setError('Terjadi kesalahan saat memperbarui password.')
    } finally {
      setLoading(false)
    }
  }

  const handleContinue = async () => {
    await supabase.auth.signOut()
    navigate('/admin/login', { replace: true })
  }

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5]">
        <p className="text-sm text-gray-500">
          Memeriksa sesi pemulihan...
        </p>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-5 py-10">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8">

        <div className="mb-7">
          <h1 className="text-2xl font-semibold text-black">
            Buat Password Baru
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Buat password baru untuk akun administrator DEROJAH.
          </p>
        </div>

        {success ? (
          <div className="space-y-5">
            <p className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
              Password berhasil diperbarui. Silakan login menggunakan password baru.
            </p>

            <button
              type="button"
              onClick={handleContinue}
              className="w-full rounded-lg bg-black py-3 text-sm font-medium text-white hover:bg-gray-800"
            >
              Lanjut ke Login
            </button>
          </div>
        ) : !hasRecoverySession ? (
          <div className="space-y-5">
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={() => navigate('/admin/forgot-password')}
              className="w-full rounded-lg bg-black py-3 text-sm font-medium text-white"
            >
              Minta Tautan Baru
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Password Baru
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-gray-300 px-4">
                <LockKeyhole size={18} className="text-gray-400" />

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  autoComplete="new-password"
                  className="w-full py-3 text-sm outline-none"
                  minLength={8}
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Konfirmasi Password
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-gray-300 px-4">
                <LockKeyhole size={18} className="text-gray-400" />

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password baru"
                  autoComplete="new-password"
                  className="w-full py-3 text-sm outline-none"
                  required
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-black py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
            </button>

          </form>
        )}
      </div>
    </main>
  )
}

export default AdminResetPassword
