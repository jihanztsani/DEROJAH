
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { LockKeyhole, Mail, ArrowRight } from 'lucide-react'

function AdminLogin() {
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

      if (loginError) throw loginError

      const { data: admin, error: adminError } = await supabase
        .from('admin_users')
        .select('must_change_password')
        .eq('user_id', data.user.id)
        .maybeSingle()

      if (adminError) throw adminError

      if (!admin) {
        await supabase.auth.signOut()
        throw new Error('Akun ini tidak memiliki akses administrator.')
      }

      navigate(
        admin.must_change_password
          ? '/admin/change-password'
          : '/admin',
        { replace: true }
      )
    } catch (err) {
      setError(
        err.message === 'Invalid login credentials'
          ? 'Email atau password tidak valid.'
          : err.message || 'Gagal login. Silakan coba lagi.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-5 py-10">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-black">
            DEROJAH
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Administration Portal
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-7 shadow-sm md:p-9">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-black">
              Admin Login
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Masuk menggunakan akun administrator.
            </p>
          </div>

          {(location.state?.message || error) && (
            <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error || location.state?.message}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-gray-300 px-4">
                <Mail size={18} className="text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full py-3 text-sm outline-none"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-gray-300 px-4">
                <LockKeyhole size={18} className="text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full py-3 text-sm outline-none"
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-black py-3.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:opacity-50"
            >
              {loading ? 'Memproses...' : 'Masuk Dashboard'}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          DEROJAH Bicycle Rental · Admin Portal
        </p>
      </div>
    </main>
  )
}

export default AdminLogin
