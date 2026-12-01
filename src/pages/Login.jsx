import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate, Link } from "react-router-dom";
import { GiGoat } from "react-icons/gi";
import { RiUserAddLine } from "react-icons/ri";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) throw error;

      navigate("/dashboard");
    } catch (error) {
      setErrorMsg("Email atau kata sandi tidak valid: " + error.message);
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
            <h4 className="fw-bold text-dark">Masuk ke GoatExpert</h4>
            <p className="text-muted small mb-0">
              SMK Salafiyah Syafi&apos;iyah — Program Keahlian Peternakan Ruminansia
            </p>
          </div>

          {errorMsg && (
            <div className="alert alert-danger py-2 small rounded-3" role="alert">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label small fw-bold text-muted">
                ALAMAT EMAIL
              </label>
              <input
                type="email"
                className="form-control form-control-lg bg-light border-0"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label small fw-bold text-muted">
                KATA SANDI
              </label>
              <input
                type="password"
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
              className="btn btn-warning w-100 py-3 fw-bold rounded-pill shadow-sm text-dark mb-3"
            >
              {loading ? "Memeriksa..." : "Masuk Sistem →"}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top d-flex justify-content-between align-items-center">
            <Link to="/" className="text-muted small text-decoration-none">
              ← Beranda
            </Link>

            <div>
              <span className="text-muted small me-1">Belum punya akun?</span>
              <Link
                to="/register"
                className="text-success fw-bold text-decoration-none d-inline-flex align-items-center gap-1"
              >
                <RiUserAddLine size={14} /> Daftar
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;