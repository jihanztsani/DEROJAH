
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

function SupabaseTest() {
  const [status, setStatus] = useState('Menguji koneksi...')

  useEffect(() => {
    async function testConnection() {
      try {
        const { error } = await supabase
          .from('connection_test')
          .select('*')
          .limit(1)

        if (error && error.code === '42P01') {
          setStatus('Koneksi berhasil! Tabel tes belum dibuat.')
          return
        }

        if (error) {
          throw error
        }

        setStatus('Koneksi Supabase berhasil!')
      } catch (error) {
        console.error('Supabase error:', error)
        setStatus(`Koneksi gagal: ${error.message}`)
      }
    }

    testConnection()
  }, [])

  return (
    <div className="p-6 text-center">
      <h2 className="text-xl font-bold">
        Tes Koneksi Supabase
      </h2>
      <p className="mt-3">{status}</p>
    </div>
  )
}

export default SupabaseTest
