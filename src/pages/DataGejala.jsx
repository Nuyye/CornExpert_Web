import React, { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import {
  RiListCheck2,
  RiAddLine,
  RiEditLine,
  RiDeleteBinLine,
  RiShieldCheckLine,
  RiCloseLine,
} from "react-icons/ri";

const DataGejala = () => {
  const { isPakar } = useAuth();
  const [gejalaList, setGejalaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [idEdit, setIdEdit] = useState(null);
  const [form, setForm] = useState({ kode: "", nama: "" });

  const fetchGejala = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("gejala")
        .select("*")
        .order("kode", { ascending: true });
      if (error) throw error;
      setGejalaList(data || []);
    } catch (err) {
      alert("Gagal memuat gejala: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGejala();
  }, []);

  const bukaTambah = () => {
    setIdEdit(null);
    setForm({ kode: "", nama: "" });
    setShowModal(true);
  };

  const bukaEdit = (item) => {
    setIdEdit(item.id);
    setForm({ kode: item.kode, nama: item.nama });
    setShowModal(true);
  };

  const simpanGejala = async (e) => {
    e.preventDefault();
    if (!isPakar) return alert("Akses ditolak! Khusus Pakar.");

    try {
      if (idEdit) {
        const { error } = await supabase
          .from("gejala")
          .update({ kode: form.kode.trim(), nama: form.nama.trim() })
          .eq("id", idEdit);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("gejala")
          .insert([{ kode: form.kode.trim(), nama: form.nama.trim() }]);
        if (error) throw error;
      }
      setShowModal(false);
      fetchGejala();
    } catch (err) {
      alert("Gagal menyimpan gejala: " + err.message);
    }
  };

  const hapusGejala = async (id) => {
    if (!isPakar) return;
    if (window.confirm("Yakin ingin menghapus gejala ini?")) {
      try {
        const { error } = await supabase.from("gejala").delete().eq("id", id);
        if (error) throw error;
        fetchGejala();
      } catch (err) {
        alert("Gagal menghapus gejala: " + err.message);
      }
    }
  };

  return (
    <div className="container-fluid pb-5">
      <div className="d-flex justify-content-between align-items-center mb-4 mt-2">
        <div>
          <h2 className="fw-bold text-dark mb-1">Data Gejala Kambing</h2>
          <p className="text-muted mb-0">
            {isPakar
              ? "Kelola kode dan deskripsi gejala klinis kambing Kacang."
              : "Daftar gejala klinis yang digunakan dalam diagnosis."}
          </p>
        </div>
        <div className="d-flex align-items-center gap-2 bg-white px-3 py-2 rounded-pill shadow-sm">
          {isPakar ? (
            <RiShieldCheckLine className="text-danger" />
          ) : (
            <RiListCheck2 className="text-success" />
          )}
          <span className={`fw-bold small ${isPakar ? "text-danger" : "text-success"}`}>
            {gejalaList.length} GEJALA
          </span>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="card-header bg-white py-3 px-4 border-bottom d-flex justify-content-between align-items-center">
          <h6 className="fw-bold m-0 text-dark">Daftar Gejala Terdaftar</h6>
          {isPakar && (
            <button
              onClick={bukaTambah}
              className="btn btn-sm btn-warning text-dark rounded-pill px-3 fw-bold d-flex align-items-center gap-1"
            >
              <RiAddLine /> Tambah Gejala
            </button>
          )}
        </div>

        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="bg-light">
                <tr>
                  <th className="py-3 ps-4 text-secondary small fw-bold" style={{ width: "120px" }}>
                    KODE
                  </th>
                  <th className="py-3 text-secondary small fw-bold">NAMA GEJALA</th>
                  {isPakar && (
                    <th
                      className="py-3 pe-4 text-center text-secondary small fw-bold"
                      style={{ width: "140px" }}
                    >
                      AKSI
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={isPakar ? 3 : 2} className="text-center py-5">
                      Memuat data gejala...
                    </td>
                  </tr>
                ) : gejalaList.length === 0 ? (
                  <tr>
                    <td colSpan={isPakar ? 3 : 2} className="text-center py-5 text-muted">
                      Belum ada data gejala.
                    </td>
                  </tr>
                ) : (
                  gejalaList.map((item) => (
                    <tr key={item.id}>
                      <td className="ps-4">
                        <span className="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill">
                          {item.kode}
                        </span>
                      </td>
                      <td className="fw-medium text-dark">{item.nama}</td>
                      {isPakar && (
                        <td className="text-center pe-4">
                          <button
                            onClick={() => bukaEdit(item)}
                            className="btn btn-sm btn-light text-primary me-2 rounded-circle p-2"
                            title="Edit gejala"
                          >
                            <RiEditLine size={16} />
                          </button>
                          <button
                            onClick={() => hapusGejala(item.id)}
                            className="btn btn-sm btn-light text-danger rounded-circle p-2"
                            title="Hapus gejala"
                          >
                            <RiDeleteBinLine size={16} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT GEJALA */}
      {isPakar && showModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center p-3"
          style={{ zIndex: 1050 }}
        >
          <div className="card border-0 shadow-lg rounded-4" style={{ maxWidth: "460px", width: "100%" }}>
            <div className="card-header bg-white border-0 p-4 d-flex justify-content-between align-items-center">
              <h5 className="fw-bold m-0">{idEdit ? "Edit Gejala" : "Tambah Gejala Baru"}</h5>
              <button
                onClick={() => setShowModal(false)}
                className="btn btn-light rounded-circle p-2"
              >
                <RiCloseLine />
              </button>
            </div>
            <div className="card-body p-4 pt-0">
              <form onSubmit={simpanGejala}>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">KODE GEJALA</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Contoh: G32"
                    value={form.kode}
                    onChange={(e) => setForm({ ...form, kode: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label small fw-bold text-muted">NAMA GEJALA</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Deskripsi gejala klinis..."
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-success w-100 rounded-pill py-2 fw-bold">
                  Simpan Gejala
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataGejala;