import assert from "node:assert/strict";
import { hitungCF } from "./hitungCF.js";

// Data Master Dummy Sesuai Basis Pengetahuan
const daftarPenyakit = [
  { id: 1, kode: "P01", nama: "Tympani", solusi: null },
  { id: 2, kode: "P02", nama: "Orf", solusi: null },
  { id: 3, kode: "P03", nama: "Cacing Gilig (Nematoda)", solusi: null },
  { id: 4, kode: "P04", nama: "Scabies/Kudis", solusi: null },
  { id: 5, kode: "P05", nama: "Diare", solusi: null },
];

const daftarAturan = [
  // P01 Tympani: G01 (0.8), G02 (0.6)
  { penyakit_id: 1, gejala_id: 1, cf_pakar: 0.8 },
  { penyakit_id: 1, gejala_id: 2, cf_pakar: 0.6 },
  // P02 Orf: G06 (0.8), G07 (0.4)
  { penyakit_id: 2, gejala_id: 6, cf_pakar: 0.8 },
  { penyakit_id: 2, gejala_id: 7, cf_pakar: 0.4 },
  // P04 Scabies: G13 (0.6), G14 (0.8), G15 (0.6)
  { penyakit_id: 4, gejala_id: 13, cf_pakar: 0.6 },
  { penyakit_id: 4, gejala_id: 14, cf_pakar: 0.8 },
  { penyakit_id: 4, gejala_id: 15, cf_pakar: 0.6 },
  // P05 Diare: G16 (0.6), G18 (0.8)
  { penyakit_id: 5, gejala_id: 16, cf_pakar: 0.6 },
  { penyakit_id: 5, gejala_id: 18, cf_pakar: 0.8 },
];

console.log("=== MULAI UNIT TEST WHITE-BOX & 5 KASUS MANUAL ===\n");

// -------------------------------------------------------------------------
// KASUS 1 (WHITE-BOX JALUR 1): Seluruh CF = 0 -> "Tidak terdiagnosis"
// -------------------------------------------------------------------------
const kasus1 = hitungCF(
  [{ gejala_id: 13, cf_user: 0 }], // User memilih skala 0 (Tidak)
  daftarAturan,
  daftarPenyakit
);
assert.equal(kasus1.status, "Tidak terdiagnosis");
assert.equal(kasus1.hasilUtama.length, 0);
console.log("✔ Kasus 1 (Jalur 1 - Semua CF = 0):", kasus1.status);

// -------------------------------------------------------------------------
// KASUS 2 (WHITE-BOX JALUR 2 - Contoh Scabies di Proposal):
// G13 (0.6 * 0.8 = 0.48), G14 (0.8 * 0.6 = 0.48), G15 (0.6 * 1.0 = 0.60)
// Kombinasi: 0.7296 -> 0.89184 (89.2%) + G07 Orf (0.4 * 0.6 = 0.24 / 24%)
// -------------------------------------------------------------------------
const kasus2 = hitungCF(
  [
    { gejala_id: 13, cf_user: 0.8 },
    { gejala_id: 14, cf_user: 0.6 },
    { gejala_id: 15, cf_user: 1.0 },
    { gejala_id: 7, cf_user: 0.6 },
  ],
  daftarAturan,
  daftarPenyakit
);
assert.equal(kasus2.status, "Terdiagnosis");
assert.equal(kasus2.hasilUtama[0].kode, "P04");
assert.equal(kasus2.hasilUtama[0].persentase, 89.2);
assert.equal(kasus2.peringkat[1].kode, "P02");
assert.equal(kasus2.peringkat[1].persentase, 24.0);
console.log(
  `✔ Kasus 2 (Jalur 2 - Scabies vs Orf): ${kasus2.hasilUtama[0].nama} (${kasus2.hasilUtama[0].persentase}%)`
);

// -------------------------------------------------------------------------
// KASUS 3 (Tympani 2 Gejala):
// G01 (0.8 * 1.0 = 0.80), G02 (0.6 * 0.8 = 0.48)
// Kombinasi: 0.80 + 0.48 * (1 - 0.80) = 0.896 -> 89.6%
// -------------------------------------------------------------------------
const kasus3 = hitungCF(
  [
    { gejala_id: 1, cf_user: 1.0 },
    { gejala_id: 2, cf_user: 0.8 },
  ],
  daftarAturan,
  daftarPenyakit
);
assert.equal(kasus3.hasilUtama[0].kode, "P01");
assert.equal(kasus3.hasilUtama[0].persentase, 89.6);
console.log(
  `✔ Kasus 3 (Tympani): ${kasus3.hasilUtama[0].nama} (${kasus3.hasilUtama[0].persentase}%)`
);

// -------------------------------------------------------------------------
// KASUS 4 (Diare 1 Gejala):
// G18 (0.8 * 0.6 = 0.48) -> 48.0%
// -------------------------------------------------------------------------
const kasus4 = hitungCF(
  [{ gejala_id: 18, cf_user: 0.6 }],
  daftarAturan,
  daftarPenyakit
);
assert.equal(kasus4.hasilUtama[0].kode, "P05");
assert.equal(kasus4.hasilUtama[0].persentase, 48.0);
console.log(
  `✔ Kasus 4 (Diare 1 Gejala): ${kasus4.hasilUtama[0].nama} (${kasus4.hasilUtama[0].persentase}%)`
);

// -------------------------------------------------------------------------
// KASUS 5 (Nilai Seri / Tie antara 2 Penyakit):
// P02 Orf G06 (0.8 * 0.6 = 0.48) vs P05 Diare G18 (0.8 * 0.6 = 0.48)
// Keduanya harus tampil sebagai hasilUtama!
// -------------------------------------------------------------------------
const kasus5 = hitungCF(
  [
    { gejala_id: 6, cf_user: 0.6 },
    { gejala_id: 18, cf_user: 0.6 },
  ],
  daftarAturan,
  daftarPenyakit
);
assert.equal(kasus5.hasilUtama.length, 2);
assert.equal(kasus5.hasilUtama[0].persentase, 48.0);
assert.equal(kasus5.hasilUtama[1].persentase, 48.0);
console.log(
  `✔ Kasus 5 (Tie/Seri): ${kasus5.hasilUtama.map((p) => p.nama).join(" & ")} (${kasus5.hasilUtama[0].persentase}%)`
);

console.log("\n=== SEMUA 5 PENGUJIAN BERHASIL 100% ===");