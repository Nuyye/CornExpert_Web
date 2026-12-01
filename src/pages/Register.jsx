import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate, Link } from "react-router-dom";
import { GiGoat } from "react-icons/gi";

const Register = () => {
  const [namaLengkap, setNamaLengkap] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            nama_lengkap: namaLengkap.trim(),
            role: "pengguna", // Default pendaftar baru sebagai pengguna (siswa/guru)
          },
        },
      });

      if (error) throw error;

      alert("Registrasi Berhasil! Silakan masuk menggunakan akun Anda.");
      navigate("/login");
    } catch (error) {
      alert("Gagal Daftar: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center vh-100 px-3"
      style={{ backgroundColor: "#0a2e1d" }}
    >
      <div
        className="card border-0 shadow-lg rounded-4 overflow-hidden"
        style={{ maxWidth: "420px", width: "100%" }}
      >
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="bg-success bg-opacity-10 p-3 rounded-circle d-inline-flex mb-3">
              <GiGoat size={40} className="text-success" />
            </div>
            <h3 className="fw-bold text-dark">Buat Akun Baru</h3>
            <p className="text-muted small mb-0">
              Pendaftaran Pengguna Sistem Pakar GoatExpert
            </p>
          </div>

          <form onSubmit={handleRegister}>
            <div className="mb-3">
              <label className="form-label small fw-bold text-muted">
                NAMA LENGKAP
              </label>
              <input
                type="text"
                className="form-control form-control-lg bg-light border-0"
                placeholder="Nama Siswa / Guru"
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-bold text-muted">
                ALAMAT EMAIL
              </label>
              <input
                type="email"
                className="form-control form-control-lg bg-light border-0"
                placeholder="siswa@smksalafiyah.sch.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label small fw-bold text-muted">
                KATA SANDI (MIN. 6 KARAKTER)
              </label>
              <input
                type="password"
                minLength={6}
                className="form-control form-control-lg bg-light border-0"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-success w-100 py-3 fw-bold rounded-pill shadow-sm mb-3"
            >
              {loading ? "Mendaftarkan..." : "Daftar Sekarang"}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <small className="text-muted">Sudah punya akun? </small>
            <Link to="/login" className="text-success fw-bold text-decoration-none">
              Masuk di Sini
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;