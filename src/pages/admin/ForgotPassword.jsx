
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { Mail, ArrowLeft } from 'lucide-react'

function ForgotPassword() {
  const [email, setEmail] = useState('jihanzfairuztsani@gmail.com')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      }
    )

    if (error) {
      setError(error.message)
    } else {
      setMessage('Email pemulihan password berhasil dikirim. Periksa inbox atau folder spam.')
    }

    setLoading(false)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-5">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8">
        <Link to="/admin/login" className="mb-8 flex items-center gap-2 text-sm text-gray-500">
          <ArrowLeft size={16} /> Kembali ke login
        </Link>

        <h1 className="text-2xl font-semibold">Reset Password</h1>
        <p className="mt-2 mb-7 text-sm text-gray-500">
          Masukkan email admin untuk menerima tautan pemulihan.
        </p>

        {message && (
          <p className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">Email</label>
            <div className="flex items-center gap-3 rounded-lg border px-4">
              <Mail size={18} className="text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full py-3 text-sm outline-none"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-black py-3 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? 'Mengirim...' : 'Kirim Email Pemulihan'}
          </button>
        </form>
      </div>
    </main>
  )
}

export default ForgotPassword
