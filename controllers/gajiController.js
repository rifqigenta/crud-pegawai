const pool = require("../config/db");

exports.getRekapGajiPegawai = async (req, res) => {
  const { id } = req.params;
  const { bulan, tahun } = req.query;

  if (req.user.role !== "admin" && req.user.id_pegawai !== parseInt(id)) {
    return res.status(403).json({ message: "Akses dilarang." });
  }

  try {
    const queryStr = `
      SELECT 
        p.id_pegawai, p.nama, j.nama_jabatan, j.gaji_pokok,
        COALESCE(pr.potongan_alpa, 0) as total_potongan_alpa,
        COALESCE(pr.potongan_terlambat, 0) as total_potongan_terlambat,
        COALESCE(pr.total_lembur, 0) as total_uang_lembur
      FROM pegawai p
      JOIN jabatan j ON p.id_jabatan = j.id_jabatan
      LEFT JOIN (
        SELECT 
          id_pegawai,
          COUNT(CASE WHEN status_hadir = 'alpa' THEN 1 END) * 100000 AS potongan_alpa,
          SUM(COALESCE(terlambat_menit, 0)) * 2000 AS potongan_terlambat,
          SUM(COALESCE(lembur_menit, 0)) * 1000 AS total_lembur
        FROM presensi
        WHERE EXTRACT(MONTH FROM tanggal) = $2 AND EXTRACT(YEAR FROM tanggal) = $3
        GROUP BY id_pegawai
      ) pr ON p.id_pegawai = pr.id_pegawai
      WHERE p.id_pegawai = $1;
    `;

    const result = await pool.query(queryStr, [id, bulan, tahun]);
    if (result.rows.length === 0) return res.status(404).json({ message: "Data tidak ditemukan" });

    const data = result.rows[0];
    const total_potongan = Number(data.total_potongan_alpa) + Number(data.total_potongan_terlambat);
    const gaji_bersih = Number(data.gaji_pokok) - total_potongan + Number(data.total_uang_lembur);

    res.json({
      ...data,
      total_potongan,
      gaji_bersih,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
