import React, { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import { RiHistoryLine, RiPrinterLine, RiEyeLine, RiCloseLine } from "react-icons/ri";

const RiwayatKonsultasi = () => {
  const { user, isPakar } = useAuth();
  const [riwayatList, setRiwayatList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailAktif, setDetailAktif] = useState(null);

  useEffect(() => {
    const fetchRiwayat = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from("konsultasi")
          .select(`
            id,
            nama_pengguna,
            tanggal_konsultasi,
            user_id,
            detail_konsultasi (
              cf_user,
              gejala (kode, nama)
            ),
            hasil_konsultasi (
              cf_akhir,
              persentase,
              is_tertinggi,
              penyakit (kode, nama, solusi)
            )
          `)
          .order("id", { ascending: false });

        // Jika bukan pakar dan user login, tampilkan riwayat miliknya
        if (!isPakar && user?.id) {
          query = query.eq("user_id", user.id);
        }

        const { data, error } = await query;
        if (error) throw error;
        setRiwayatList(data || []);
      } catch (err) {
        console.error("Gagal memuat riwayat:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRiwayat();
  }, [user, isPakar]);

  return (
    <div className="container-fluid pb-5">
      <div className="d-flex justify-content-between align-items-center mb-4 mt-2">
        <div>
          <h2 className="fw-bold text-dark mb-1">Riwayat Konsultasi</h2>
          <p className="text-muted mb-0">
            Catatan hasil diagnosis penyakit kambing menggunakan Certainty Factor.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2 bg-white px-3 py-2 rounded-pill shadow-sm">
          <RiHistoryLine className="text-success" size={20} />
          <span className="fw-bold small text-success">{riwayatList.length} CATATAN</span>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="bg-light">
                <tr>
                  <th className="py-3 ps-4 text-secondary small fw-bold">TANGGAL</th>
                  <th className="py-3 text-secondary small fw-bold">PENGGUNA</th>
                  <th className="py-3 text-secondary small fw-bold">HASIL DIAGNOSIS UTAMA</th>
                  <th className="py-3 text-secondary small fw-bold">NILAI CF</th>
                  <th className="py-3 pe-4 text-center text-secondary small fw-bold">AKSI</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-5">
                      Memuat riwayat konsultasi...
                    </td>
                  </tr>
                ) : riwayatList.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-5 text-muted">
                      Belum ada riwayat konsultasi tersimpan.
                    </td>
                  </tr>
                ) : (
                  riwayatList.map((row) => {
                    const utama = row.hasil_konsultasi?.filter((h) => h.is_tertinggi) || [];
                    return (
                      <tr key={row.id}>
                        <td className="ps-4 small text-muted">
                          {new Date(row.tanggal_konsultasi).toLocaleString("id-ID")}
                        </td>
                        <td className="fw-semibold text-dark">
                          {row.nama_pengguna || "Pengguna Umum"}
                        </td>
                        <td>
                          {utama.length > 0 ? (
                            utama.map((u, i) => (
                              <span key={i} className="badge bg-success me-1">
                                {u.penyakit?.kode} - {u.penyakit?.nama}
                              </span>
                            ))
                          ) : (
                            <span className="badge bg-secondary">Tidak terdiagnosis</span>
                          )}
                        </td>
                        <td className="fw-bold text-success">
                          {utama.length > 0 ? `${utama[0].persentase}%` : "0%"}
                        </td>
                        <td className="text-center pe-4">
                          <button
                            onClick={() => setDetailAktif(row)}
                            className="btn btn-sm btn-outline-success rounded-pill px-3 fw-bold"
                          >
                            <RiEyeLine className="me-1" /> Detail
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL DETAIL RIWAYAT */}
      {detailAktif && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center p-3"
          style={{ zIndex: 1050 }}
        >
          <div
            className="card border-0 shadow-lg rounded-4 overflow-hidden"
            style={{ maxWidth: "600px", width: "100%" }}
          >
            <div className="card-header bg-success text-white p-4 d-flex justify-content-between align-items-center">
              <div>
                <h5 className="fw-bold mb-0">Detail Hasil Konsultasi</h5>
                <small className="opacity-75">
                  {new Date(detailAktif.tanggal_konsultasi).toLocaleString("id-ID")}
                </small>
              </div>
              <button
                onClick={() => setDetailAktif(null)}
                className="btn btn-light btn-sm rounded-circle p-2"
              >
                <RiCloseLine />
              </button>
            </div>
            <div className="card-body p-4" style={{ maxHeight: "75vh", overflowY: "auto" }}>
              <p className="small text-muted mb-3">
                Pengguna: <strong>{detailAktif.nama_pengguna}</strong>
              </p>

              <h6 className="fw-bold small text-muted">GEJALA YANG DIPILIH:</h6>
              <ul className="list-group mb-3 small">
                {detailAktif.detail_konsultasi?.map((d, idx) => (
                  <li
                    key={idx}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    <span>
                      <strong>{d.gejala?.kode}</strong> - {d.gejala?.nama}
                    </span>
                    <span className="badge bg-light text-dark border">
                      CF User: {d.cf_user}
                    </span>
                  </li>
                ))}
              </ul>

              <h6 className="fw-bold small text-muted">PERINGKAT HASIL PERHITUNGAN CF:</h6>
              {detailAktif.hasil_konsultasi?.length > 0 ? (
                <ul className="list-group mb-3 small">
                  {[...detailAktif.hasil_konsultasi]
                    .sort((a, b) => b.cf_akhir - a.cf_akhir)
                    .map((h, idx) => (
                      <li
                        key={idx}
                        className={`list-group-item d-flex justify-content-between align-items-center ${
                          h.is_tertinggi ? "list-group-item-success fw-bold" : ""
                        }`}
                      >
                        <span>
                          {h.penyakit?.kode} - {h.penyakit?.nama}
                        </span>
                        <span>{h.persentase}%</span>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="small text-muted">Tidak terdiagnosis (semua CF = 0).</p>
              )}

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button
                  onClick={() => window.print()}
                  className="btn btn-outline-success rounded-pill px-4 fw-bold"
                >
                  <RiPrinterLine className="me-1" /> Cetak
                </button>
                <button
                  onClick={() => setDetailAktif(null)}
                  className="btn btn-secondary rounded-pill px-4"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiwayatKonsultasi;