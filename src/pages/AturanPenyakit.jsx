import React, { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import {
  RiBookReadLine,
  RiAddLine,
  RiCloseLine,
  RiShieldCheckLine,
  RiEditLine,
  RiAlertLine,
} from "react-icons/ri";

const SKALA_CF_PAKAR = [
  { nilai: 0, label: "0 - Tidak" },
  { nilai: 0.2, label: "0,2 - Tidak Tahu" },
  { nilai: 0.4, label: "0,4 - Sedikit Yakin / Mungkin" },
  { nilai: 0.6, label: "0,6 - Cukup Yakin / Kemungkinan Besar" },
  { nilai: 0.8, label: "0,8 - Yakin / Hampir Pasti" },
  { nilai: 1, label: "1,0 - Sangat Yakin / Pasti" },
];

const AturanPenyakit = () => {
  const { isPakar } = useAuth();
  const [aturanList, setAturanList] = useState([]);
  const [adaNilaiContoh, setAdaNilaiContoh] = useState(false);
  const [loading, setLoading] = useState(true);

  // State Modal Tambah / Edit CF Pakar
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [penyakitOptions, setPenyakitOptions] = useState([]);
  const [gejalaOptions, setGejalaOptions] = useState([]);
  const [form, setForm] = useState({
    penyakit_id: "",
    gejala_id: "",
    cf_pakar: 0.6,
  });

  const fetchAturan = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("basis_pengetahuan")
        .select(`
          id,
          penyakit_id,
          gejala_id,
          cf_pakar,
          is_sample,
          keterangan,
          penyakit (id, kode, nama),
          gejala (id, kode, nama)
        `)
        .order("id", { ascending: true });

      if (error) throw error;

      const hasSample = (data || []).some((r) => r.is_sample);
      setAdaNilaiContoh(hasSample);

      const groupedData = {};
      (data || []).forEach((row) => {
        if (row.penyakit && row.gejala) {
          const pKode = row.penyakit.kode;
          if (!groupedData[pKode]) {
            groupedData[pKode] = {
              penyakit: row.penyakit,
              gejalaList: [],
            };
          }
          groupedData[pKode].gejalaList.push({
            ...row.gejala,
            relasi_id: row.id,
            penyakit_id: row.penyakit_id,
            gejala_id: row.gejala_id,
            cf_pakar: row.cf_pakar,
            is_sample: row.is_sample,
          });
        }
      });

      const sortedGroups = Object.values(groupedData).sort((a, b) =>
        a.penyakit.kode.localeCompare(b.penyakit.kode)
      );
      setAturanList(sortedGroups);
    } catch (err) {
      console.error("Error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    const { data: pData } = await supabase
      .from("penyakit")
      .select("id, kode, nama")
      .order("kode");
    const { data: gData } = await supabase
      .from("gejala")
      .select("id, kode, nama")
      .order("kode");
    setPenyakitOptions(pData || []);
    setGejalaOptions(gData || []);
  };

  useEffect(() => {
    fetchAturan();
    fetchOptions();
  }, []);

  const bukaTambah = () => {
    setEditId(null);
    setForm({ penyakit_id: "", gejala_id: "", cf_pakar: 0.6 });
    setShowModal(true);
  };

  const bukaEditCF = (gItem) => {
    setEditId(gItem.relasi_id);
    setForm({
      penyakit_id: gItem.penyakit_id,
      gejala_id: gItem.gejala_id,
      cf_pakar: Number(gItem.cf_pakar),
    });
    setShowModal(true);
  };

  const handleSimpan = async (e) => {
    e.preventDefault();
    if (!isPakar) return alert("Akses ditolak! Khusus Pakar (Admin).");
    if (!form.penyakit_id || !form.gejala_id) return alert("Pilih penyakit dan gejala.");

    try {
      if (editId) {
        const { error } = await supabase
          .from("basis_pengetahuan")
          .update({
            cf_pakar: parseFloat(form.cf_pakar),
            is_sample: false,
            keterangan: "Nilai tervalidasi pakar",
          })
          .eq("id", editId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("basis_pengetahuan").insert([
          {
            penyakit_id: parseInt(form.penyakit_id, 10),
            gejala_id: parseInt(form.gejala_id, 10),
            cf_pakar: parseFloat(form.cf_pakar),
            is_sample: false,
            keterangan: "Nilai tervalidasi pakar",
          },
        ]);
        if (error) throw error;
      }

      setShowModal(false);
      setEditId(null);
      fetchAturan();
    } catch (err) {
      alert("Gagal menyimpan aturan: " + err.message);
    }
  };

  const handleHapusRelasi = async (idRelasi) => {
    if (!isPakar) return;
    if (window.confirm("Hapus hubungan gejala ini dari aturan penyakit?")) {
      try {
        const { error } = await supabase
          .from("basis_pengetahuan")
          .delete()
          .eq("id", idRelasi);
        if (error) throw error;
        fetchAturan();
      } catch (err) {
        alert("Gagal hapus: " + err.message);
      }
    }
  };

  return (
    <div className="container-fluid pb-5">
      <div className="d-flex justify-content-between align-items-center mb-4 mt-2">
        <div>
          <h2 className="fw-bold text-dark mb-1">Basis Pengetahuan &amp; Nilai CF Pakar</h2>
          <p className="text-muted mb-0">
            {isPakar
              ? "Kelola relasi penyakit–gejala dan nilai CF pakar (skala 0 – 1)."
              : "Daftar aturan diagnosis dan bobot CF pakar (Mode Lihat)."}
          </p>
        </div>
        <div className="d-flex align-items-center gap-2 bg-white px-3 py-2 rounded-pill shadow-sm">
          {isPakar ? (
            <RiShieldCheckLine className="text-danger" />
          ) : (
            <RiBookReadLine className="text-success" />
          )}
          <span className={`fw-bold small ${isPakar ? "text-danger" : "text-success"}`}>
            {isPakar ? "ADMIN PAKAR" : "RULE BASE CF"}
          </span>
        </div>
      </div>

      {/* BANNER PENANDA JIKA MASIH ADA NILAI CONTOH */}
      {adaNilaiContoh && (
        <div className="alert alert-warning border-0 shadow-sm rounded-4 d-flex align-items-center gap-3 mb-4">
          <RiAlertLine className="text-dark flex-shrink-0" size={24} />
          <div className="small text-dark">
            <strong>Perhatian (NILAI CONTOH):</strong> Sebagian nilai <code>cf_pakar</code> saat ini masih menggunakan nilai contoh sementara (<code>is_sample = true</code>). Pakar dapat mengubah nilai CF langsung melalui tombol edit pada masing-masing gejala tanpa mengubah kode program.
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="card-header bg-white py-3 px-4 border-bottom d-flex justify-content-between align-items-center">
          <h6 className="fw-bold m-0 text-dark">Daftar 45 Aturan Diagnosis Aktif</h6>

          {isPakar && (
            <button
              onClick={bukaTambah}
              className="btn btn-sm btn-success rounded-pill px-3 fw-bold d-flex align-items-center gap-2"
            >
              <RiAddLine /> Tambah Aturan Baru
            </button>
          )}
        </div>

        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="bg-light">
                <tr>
                  <th className="py-3 ps-4 text-secondary small fw-bold" style={{ width: "100px" }}>
                    KODE
                  </th>
                  <th className="py-3 text-secondary small fw-bold" style={{ width: "220px" }}>
                    NAMA PENYAKIT
                  </th>
                  <th className="py-3 text-secondary small fw-bold">
                    GEJALA TERKAIT &amp; NILAI CF PAKAR
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="3" className="text-center py-5">
                      Memuat aturan basis pengetahuan...
                    </td>
                  </tr>
                ) : aturanList.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="text-center py-5">
                      Belum ada aturan.
                    </td>
                  </tr>
                ) : (
                  aturanList.map((item, index) => (
                    <tr key={index}>
                      <td className="ps-4">
                        <span className="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill">
                          {item.penyakit.kode}
                        </span>
                      </td>
                      <td className="fw-bold text-dark">{item.penyakit.nama}</td>
                      <td className="py-3">
                        <div className="d-flex flex-wrap gap-2">
                          {item.gejalaList.map((g, idx) => (
                            <div
                              key={idx}
                              className="d-flex align-items-center gap-2 bg-light border px-3 py-1 rounded-pill small text-dark shadow-sm"
                            >
                              <span className="fw-bold text-success">{g.kode}</span>
                              <span>{g.nama}</span>
                              <span className="badge bg-dark text-white rounded-pill">
                                CF: {g.cf_pakar}
                              </span>
                              {g.is_sample && (
                                <span
                                  className="badge bg-warning text-dark rounded-pill"
                                  title="NILAI CONTOH, ganti dengan nilai pakar"
                                >
                                  Contoh
                                </span>
                              )}

                              {isPakar && (
                                <>
                                  <button
                                    onClick={() => bukaEditCF(g)}
                                    className="btn btn-link p-0 text-primary ms-1"
                                    title="Ubah nilai CF Pakar"
                                  >
                                    <RiEditLine size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleHapusRelasi(g.relasi_id)}
                                    className="btn btn-link p-0 text-danger"
                                    style={{ textDecoration: "none" }}
                                    title="Hapus relasi"
                                  >
                                    ×
                                  </button>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT CF PAKAR */}
      {isPakar && showModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center p-3"
          style={{ zIndex: 1050 }}
        >
          <div className="card border-0 shadow-lg rounded-4" style={{ maxWidth: "500px", width: "100%" }}>
            <div className="card-header bg-white border-0 p-4 d-flex justify-content-between align-items-center">
              <h5 className="fw-bold m-0">
                {editId ? "Ubah Nilai CF Pakar" : "Tambah Aturan Gejala–Penyakit"}
              </h5>
              <button
                onClick={() => setShowModal(false)}
                className="btn btn-light rounded-circle p-2"
              >
                <RiCloseLine />
              </button>
            </div>
            <div className="card-body p-4 pt-0">
              <form onSubmit={handleSimpan}>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">PENYAKIT</label>
                  <select
                    className="form-select"
                    value={form.penyakit_id}
                    disabled={Boolean(editId)}
                    onChange={(e) => setForm({ ...form, penyakit_id: e.target.value })}
                    required
                  >
                    <option value="">-- Pilih Penyakit --</option>
                    {penyakitOptions.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.kode} - {p.nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">GEJALA</label>
                  <select
                    className="form-select"
                    value={form.gejala_id}
                    disabled={Boolean(editId)}
                    onChange={(e) => setForm({ ...form, gejala_id: e.target.value })}
                    required
                  >
                    <option value="">-- Pilih Gejala --</option>
                    {gejalaOptions.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.kode} - {g.nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold text-muted">
                    NILAI CF PAKAR (6 SKALA CERTAINTY FACTOR)
                  </label>
                  <select
                    className="form-select border-success fw-semibold"
                    value={form.cf_pakar}
                    onChange={(e) => setForm({ ...form, cf_pakar: e.target.value })}
                    required
                  >
                    {SKALA_CF_PAKAR.map((s) => (
                      <option key={s.nilai} value={s.nilai}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button type="submit" className="btn btn-success w-100 rounded-pill py-2 fw-bold">
                  Simpan Nilai CF Pakar
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AturanPenyakit;