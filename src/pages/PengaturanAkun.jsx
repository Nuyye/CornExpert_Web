import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import { RiLockPasswordLine, RiUser3Line, RiShieldCheckLine } from "react-icons/ri";

const PengaturanAkun = () => {
  const { user, profile, isPakar } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState({ tipe: "", teks: "" });

  const handleUbahPassword = async (e) => {
    e.preventDefault();
    setPesan({ tipe: "", teks: "" });

    if (newPassword.length < 6) {
      return setPesan({
        tipe: "danger",
        teks: "Kata sandi baru minimal harus 6 karakter.",
      });
    }

    if (newPassword !== confirmPassword) {
      return setPesan({
        tipe: "danger",
        teks: "Konfirmasi kata sandi tidak cocok.",
      });
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setPesan({
        tipe: "success",
        teks: "Kata sandi berhasil diperbarui!",
      });
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPesan({
        tipe: "danger",
        teks: "Gagal memperbarui kata sandi: " + err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="container-fluid py-5 text-center">
        <div className="card border-0 shadow-sm rounded-4 p-5 mx-auto" style={{ maxWidth: "500px" }}>
          <h5 className="fw-bold text-dark">Anda Belum Masuk</h5>
          <p className="text-muted small">
            Silakan masuk terlebih dahulu untuk mengakses pengaturan akun dan kata sandi.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid pb-5">
      <div className="mb-4 mt-2">
        <h2 className="fw-bold text-dark mb-1">Pengaturan Akun</h2>
        <p className="text-muted mb-0">Informasi peran pengguna dan pembaruan kata sandi.</p>
      </div>

      <div className="row g-4">
        {/* INFO PROFIL */}
        <div className="col-md-5">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <div className="d-flex align-items-center gap-3 mb-4">
                <div className="bg-success bg-opacity-10 text-success p-3 rounded-circle">
                  <RiUser3Line size={28} />
                </div>
                <div>
                  <h5 className="fw-bold text-dark mb-0">
                    {profile?.nama_lengkap || user.email}
                  </h5>
                  <small className="text-muted">{user.email}</small>
                </div>
              </div>

              <div className="bg-light p-3 rounded-3 d-flex justify-content-between align-items-center">
                <span className="small fw-bold text-muted">PERAN AKSES</span>
                <span
                  className={`badge rounded-pill px-3 py-2 ${
                    isPakar ? "bg-danger" : "bg-success"
                  }`}
                >
                  <RiShieldCheckLine className="me-1" />
                  {isPakar ? "PAKAR (ADMIN)" : "PENGGUNA (SISWA/GURU)"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* FORM GANTI KATA SANDI */}
        <div className="col-md-7">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-header bg-white py-3 px-4 border-bottom">
              <h6 className="fw-bold m-0 text-dark d-flex align-items-center gap-2">
                <RiLockPasswordLine className="text-warning" /> Ubah Kata Sandi
              </h6>
            </div>
            <div className="card-body p-4">
              {pesan.teks && (
                <div className={`alert alert-${pesan.tipe} small rounded-3`}>
                  {pesan.teks}
                </div>
              )}

              <form onSubmit={handleUbahPassword}>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    KATA SANDI BARU
                  </label>
                  <input
                    type="password"
                    className="form-control bg-light border-0 py-2"
                    placeholder="Minimal 6 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold text-muted">
                    KONFIRMASI KATA SANDI BARU
                  </label>
                  <input
                    type="password"
                    className="form-control bg-light border-0 py-2"
                    placeholder="Ulangi kata sandi baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-success rounded-pill px-4 py-2 fw-bold"
                >
                  {loading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PengaturanAkun;