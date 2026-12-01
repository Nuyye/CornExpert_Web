export function hitungCF(gejalaTerpilih, daftarAturan, daftarPenyakit) {
  // Simpul 1: Inisialisasi peta skor CF per penyakit (default 0)
  const skorPenyakit = {};
  daftarPenyakit.forEach((p) => {
    skorPenyakit[p.id] = {
      penyakit: p,
      cfLama: 0,
      adaGejala: false,
    };
  });

  // Simpul 2: Hitung CF gejala (CF_pakar * CF_user) dan kombinasikan per penyakit
  gejalaTerpilih.forEach((input) => {
    const aturanCocok = daftarAturan.filter(
      (a) => a.gejala_id === input.gejala_id
    );

    aturanCocok.forEach((aturan) => {
      const target = skorPenyakit[aturan.penyakit_id];
      if (target) {
        const cfGejala = Number(aturan.cf_pakar) * Number(input.cf_user);
        if (!target.adaGejala) {
          target.cfLama = cfGejala;
          target.adaGejala = true;
        } else {
          target.cfLama = target.cfLama + cfGejala * (1 - target.cfLama);
        }
      }
    });
  });

  // Simpul 3: Format ke persentase & urutkan dari nilai tertinggi
  const peringkat = Object.values(skorPenyakit)
    .map((item) => ({
      ...item.penyakit,
      cf_akhir: Number(item.cfLama.toFixed(5)),
      persentase: Number((item.cfLama * 100).toFixed(1)),
    }))
    .filter((item) => item.cf_akhir > 0)
    .sort((a, b) => b.cf_akhir - a.cf_akhir);

  // Simpul 4 (Decision Node): Cek apakah ada penyakit dengan CF > 0
  if (peringkat.length === 0) {
    // Simpul 5 (Jalur 1): Seluruh CF = 0 -> Tidak terdiagnosis
    return {
      status: "Tidak terdiagnosis",
      hasilUtama: [],
      peringkat: [],
    };
  }

  // Simpul 6 (Jalur 2): Ambil nilai CF tertinggi (mendukung seri/tie)
  const nilaiTertinggi = peringkat[0].cf_akhir;
  const hasilUtama = peringkat.filter((p) => p.cf_akhir === nilaiTertinggi);

  // Simpul 7-10: Kembalikan hasil diagnosis lengkap beserta peringkat
  return {
    status: "Terdiagnosis",
    hasilUtama,
    peringkat,
  };
}