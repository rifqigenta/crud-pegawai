const pool = require("../config/db");
const bcrypt = require("bcryptjs");

// GET
exports.getAllPegawai = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      const result = await pool.query("SELECT id_pegawai, nama, gelar, id_jabatan, email, role FROM pegawai WHERE id_pegawai = $1", [req.user.id_pegawai]);
      return res.json(result.rows);
    }
    const result = await pool.query("SELECT id_pegawai, nama, gelar, id_jabatan, email, role FROM pegawai");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST Create
exports.createPegawai = async (req, res) => {
  const { nama, gelar, id_jabatan, email, password, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query("INSERT INTO pegawai (nama, gelar, id_jabatan, email, password, role) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_pegawai, nama", [
      nama,
      gelar,
      id_jabatan,
      email,
      hashedPassword,
      role || "user",
    ]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
