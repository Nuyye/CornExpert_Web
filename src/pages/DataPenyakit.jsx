import React, { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  RiVirusFill,
  RiAddLine,
  RiEditLine,
  RiDeleteBinLine,
  RiImageAddLine,
  RiShieldCheckLine,
} from "react-icons/ri";

const DataPenyakit = () => {
  const { isPakar } = useAuth();

  const [dataPenyakit, setDataPenyakit] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("tabel");
  const [idEdit, setIdEdit] = useState(null);

  const [form, setForm] = useState({
    kode: "",
    nama: "",
    solusi: "",
    penyebab: "",
    jenis_penyebab: "Belum Diketahui",
    foto_url: "",
    foto_penyebab: "",
  });

  const ambilData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("penyakit")
        .select("*")
        .order("kode", { ascending: true });
      if (error) throw error;
      setDataPenyakit(data || []);
    } catch (error) {
      alert("Gagal ambil data: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilData();
  }, []);

  const hapusData = async (id) => {
    if (!isPakar) return alert("Akses ditolak! Khusus Pakar (Admin).");
    if (window.confirm("Yakin ingin menghapus data penyakit ini?")) {
      try {
        const { error } = await supabase.from("penyakit").delete().eq("id", id);
        if (error) throw error;
        ambilData();
      } catch (error) {
        alert("Gagal hapus: " + error.message);
      }
    }
  };

  const simpanData = async (e) => {
    e.preventDefault();
    if (!isPakar) return alert("Akses ditolak! Khusus Pakar (Admin).");

    const payload = {
      ...form,
      solusi: form.solusi.trim() === "" ? null : form.solusi.trim(),
      foto_url: form.foto_url.trim() === "" ? null : form.foto_url.trim(),
      foto_penyebab: form.foto_penyebab.trim() === "" ? null : form.foto_penyebab.trim(),
    };

    try {
      if (mode === "tambah") {
        const { error } = await supabase.from("penyakit").insert([payload]);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("penyakit")
          .update(payload)
          .eq("id", idEdit);
        if (error) throw error;
      }
      resetForm();
      ambilData();
    } catch (error) {
      alert("Gagal simpan: " + error.message);
    }
  };

  const resetForm = () => {
    setMode("tabel");
    setIdEdit(null);
    setForm({
      kode: "",
      nama: "",
      solusi: "",
      penyebab: "",
      jenis_penyebab: "Belum Diketahui",
      foto_url: "",
      foto_penyebab: "",
    });
  };

  const bukaEdit = (item) => {
    if (!isPakar) return;
    setMode("edit");
    setIdEdit(item.id);
    setForm({
      kode: item.kode,
      nama: item.nama,
      solusi: item.solusi || "",
      penyebab: item.penyebab || "",
      jenis_penyebab: item.jenis_penyebab || "Belum Diketahui",
      foto_url: item.foto_url || "",
      foto_penyebab: item.foto_penyebab || "",
    });
  };

  return (
    <div className="container-fluid pb-5">
      <div className="d-flex justify-content-between align-items-center mb-4 mt-2">
        <div>
          <h2 className="fw-bold text-dark mb-1">Data Penyakit Kambing</h2>
          <p className="text-muted mb-0">
            {isPakar
              ? "Kelola data penyakit kambing Kacang dan solusi penanganan (Mode Pakar)."
              : "Daftar referensi penyakit kambing Kacang (Mode Lihat)."}
          </p>
        </div>
        <div className="d-flex align-items-center gap-2 bg-white px-3 py-2 rounded-pill shadow-sm">
          {isPakar ? (
            <RiShieldCheckLine className="text-danger" />
          ) : (
            <RiVirusFill className="text-success" />
          )}
          <span className={`fw-bold small ${isPakar ? "text-danger" : "text-success"}`}>
            {isPakar ? "PAKAR ACCESS" : "READ ONLY"}
          </span>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h5 className="fw-bold mb-0 text-dark">
              {mode === "tabel"
                ? "Daftar Penyakit Kambing Terdaftar"
                : mode === "tambah"
                ? "Tambah Penyakit Baru"
                : "Edit Data Penyakit"}
            </h5>

            {isPakar && mode === "tabel" && (
              <button
                onClick={() => {
                  resetForm();
                  setMode("tambah");
                }}
                className="btn btn-warning fw-bold text-dark rounded-pill px-4 shadow-sm d-flex align-items-center gap-2"
              >
                <RiAddLine /> Tambah Penyakit
              </button>
            )}

            {mode !== "tabel" && (
              <button onClick={resetForm} className="btn btn-light rounded-pill px-4">
                Batal
              </button>
            )}
          </div>

          {mode === "tabel" ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="bg-light">
                  <tr>
                    <th className="py-3 ps-3 rounded-start text-secondary small fw-bold">KODE</th>
                    <th className="py-3 text-secondary small fw-bold">NAMA PENYAKIT</th>
                    <th className="py-3 text-secondary small fw-bold">STATUS SOLUSI</th>
                    <th
                      className="py-3 pe-3 rounded-end text-center text-secondary small fw-bold"
                      style={{ width: isPakar ? "190px" : "110px" }}
                    >
                      AKSI
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="4" className="text-center py-5">
                        Memuat data penyakit...
                      </td>
                    </tr>
                  ) : dataPenyakit.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-5 text-muted">
                        Belum ada data penyakit.
                      </td>
                    </tr>
                  ) : (
                    dataPenyakit.map((item) => (
                      <tr key={item.id}>
                        <td className="ps-3">
                          <span className="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill">
                            {item.kode}
                          </span>
                        </td>
                        <td className="fw-bold text-dark">
                          {item.nama}
                          {item.foto_url && (
                            <RiImageAddLine
                              className="ms-2 text-success"
                              title="Memiliki gambar penyakit"
                            />
                          )}
                        </td>
                        <td className="small">
                          {item.solusi ? (
                            <span className="badge bg-success bg-opacity-10 text-success">
                              Sudah diisi pakar
                            </span>
                          ) : (
                            <span className="badge bg-warning bg-opacity-25 text-dark">
                              Menunggu isi pakar
                            </span>
                          )}
                        </td>
                        <td className="text-center pe-3">
                          <Link
                            to={`/penyakit/${item.id}`}
                            className="btn btn-sm btn-success me-2 rounded-pill px-3 py-1 fw-bold"
                            style={{ fontSize: "0.8rem" }}
                          >
                            Detail
                          </Link>

                          {isPakar && (
                            <>
                              <button
                                onClick={() => bukaEdit(item)}
                                className="btn btn-sm btn-light text-primary me-2 rounded-circle p-2"
                                title="Edit penyakit & solusi"
                              >
                                <RiEditLine size={16} />
                              </button>
                              <button
                                onClick={() => hapusData(item.id)}
                                className="btn btn-sm btn-light text-danger rounded-circle p-2"
                                title="Hapus penyakit"
                              >
                                <RiDeleteBinLine size={16} />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : isPakar ? (
            <form onSubmit={simpanData}>
              <div className="row g-3">
                <div className="col-12">
                  <h6 className="fw-bold text-success border-bottom pb-2">
                    1. Informasi Dasar Penyakit
                  </h6>
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold text-muted">KODE PENYAKIT</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Contoh: P10"
                    value={form.kode}
                    onChange={(e) => setForm({ ...form, kode: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-9">
                  <label className="form-label small fw-bold text-muted">NAMA PENYAKIT</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Nama penyakit kambing"
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    required
                  />
                </div>

                <div className="col-12 mt-4">
                  <h6 className="fw-bold text-success border-bottom pb-2">
                    2. Solusi Penanganan (Diisi oleh Pakar)
                  </h6>
                </div>
                <div className="col-12">
                  <label className="form-label small fw-bold text-muted">
                    SOLUSI PENANGANAN (OPSIONAL / KOSONGKAN JIKA BELUM ADA)
                  </label>
                  <textarea
                    className="form-control"
                    rows="4"
                    placeholder="Isi panduan penanganan dari pakar Peternakan Ruminansia..."
                    value={form.solusi}
                    onChange={(e) => setForm({ ...form, solusi: e.target.value })}
                  ></textarea>
                </div>

                <div className="col-12 mt-4">
                  <h6 className="fw-bold text-success border-bottom pb-2">
                    3. Gambar Penyakit (Opsional)
                  </h6>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">
                    URL GAMBAR PENYAKIT (OPSIONAL)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="https://... (kosongkan jika belum ada foto)"
                    value={form.foto_url}
                    onChange={(e) => setForm({ ...form, foto_url: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">
                    PENYEBAB / AGEN (OPSIONAL)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Contoh: Tungau Sarcoptes scabiei"
                    value={form.penyebab}
                    onChange={(e) => setForm({ ...form, penyebab: e.target.value })}
                  />
                </div>

                <div className="col-12 mt-4">
                  <button
                    type="submit"
                    className="btn btn-success fw-bold w-100 py-3 rounded-pill shadow-sm"
                  >
                    Simpan Data Penyakit
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="text-center py-5">
              <h4 className="text-danger">Akses Ditolak</h4>
              <p>Halaman ini hanya dapat diubah oleh Pakar (Admin).</p>
              <button onClick={resetForm} className="btn btn-secondary">
                Kembali
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataPenyakit;