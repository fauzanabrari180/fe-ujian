import { useEffect, useState } from 'react';
import './App.css';

const API_URL = 'http://localhost:3000/siswa';

const INITIAL_FORM = {
  kode_siswa: '',
  nama_siswa: '',
  alamat_siswa: '',
  tanggal_lahir_siswa: '',
  jurusan_siswa: '',
};

function formatDateInput(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

function formatDateDisplay(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function App() {
  const [siswaList, setSiswaList] = useState([]);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchSiswa = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(API_URL);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memuat data siswa');
      setSiswaList(Array.isArray(json.data) ? json.data : []);
    } catch (err) {
      setError(err.message || 'Tidak dapat terhubung ke server backend');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSiswa();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    const isEdit = editId !== null;
    const url = isEdit ? `${API_URL}/${editId}` : API_URL;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menyimpan data siswa');

      setMessage(json.message || (isEdit ? 'Data siswa berhasil diperbarui' : 'Data siswa berhasil ditambahkan'));
      resetForm();
      await fetchSiswa();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat menyimpan data');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (siswa) => {
    setEditId(siswa.id);
    setFormData({
      kode_siswa: siswa.kode_siswa || '',
      nama_siswa: siswa.nama_siswa || '',
      alamat_siswa: siswa.alamat_siswa || '',
      tanggal_lahir_siswa: formatDateInput(siswa.tanggal_lahir_siswa),
      jurusan_siswa: siswa.jurusan_siswa || '',
    });
    setError('');
    setMessage('');
  };

  const handleDelete = async (siswa) => {
    const confirmed = window.confirm(`Hapus data siswa "${siswa.nama_siswa}"?`);
    if (!confirmed) return;

    setError('');
    setMessage('');
    try {
      const res = await fetch(`${API_URL}/${siswa.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menghapus data siswa');

      setMessage(json.message || 'Data siswa berhasil dihapus');
      if (editId === siswa.id) resetForm();
      await fetchSiswa();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat menghapus data');
    }
  };

  const filteredSiswa = siswaList.filter((item) => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return true;
    return (
      String(item.kode_siswa || '').toLowerCase().includes(keyword) ||
      String(item.nama_siswa || '').toLowerCase().includes(keyword) ||
      String(item.jurusan_siswa || '').toLowerCase().includes(keyword)
    );
  });

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>Manajemen Data Siswa</h1>
          <p>Kelola data siswa yang terhubung langsung ke API backend.</p>
        </div>
        <span className="badge">{siswaList.length} Siswa</span>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="layout">
        <section className="card">
          <h2>{editId !== null ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}</h2>
          <form onSubmit={handleSubmit} className="form">
            <label>
              Kode Siswa
              <input
                type="text"
                name="kode_siswa"
                value={formData.kode_siswa}
                onChange={handleChange}
                placeholder="Contoh: S001"
                required
              />
            </label>

            <label>
              Nama Siswa
              <input
                type="text"
                name="nama_siswa"
                value={formData.nama_siswa}
                onChange={handleChange}
                placeholder="Masukkan nama lengkap"
                required
              />
            </label>

            <label>
              Alamat
              <textarea
                name="alamat_siswa"
                value={formData.alamat_siswa}
                onChange={handleChange}
                placeholder="Masukkan alamat siswa"
                rows={3}
                required
              />
            </label>

            <label>
              Tanggal Lahir
              <input
                type="date"
                name="tanggal_lahir_siswa"
                value={formData.tanggal_lahir_siswa}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Jurusan
              <input
                type="text"
                name="jurusan_siswa"
                value={formData.jurusan_siswa}
                onChange={handleChange}
                placeholder="Contoh: RPL / TKJ"
                required
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Menyimpan...' : editId !== null ? 'Simpan Perubahan' : 'Tambah Siswa'}
              </button>
              {editId !== null && (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card">
          <div className="table-header">
            <h2>Daftar Siswa</h2>
            <input
              type="search"
              className="search-input"
              placeholder="Cari kode, nama, atau jurusan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <p className="empty-state">Memuat data siswa...</p>
          ) : filteredSiswa.length === 0 ? (
            <p className="empty-state">Belum ada data siswa yang sesuai.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Nama</th>
                    <th>Alamat</th>
                    <th>Tanggal Lahir</th>
                    <th>Jurusan</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSiswa.map((siswa) => (
                    <tr key={siswa.id}>
                      <td>{siswa.kode_siswa}</td>
                      <td>{siswa.nama_siswa}</td>
                      <td>{siswa.alamat_siswa}</td>
                      <td>{formatDateDisplay(siswa.tanggal_lahir_siswa)}</td>
                      <td>{siswa.jurusan_siswa}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-small btn-edit"
                            onClick={() => handleEdit(siswa)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-small btn-delete"
                            onClick={() => handleDelete(siswa)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
