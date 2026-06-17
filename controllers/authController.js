const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query("SELECT * FROM pegawai WHERE LOWER(TRIM(email)) = LOWER(TRIM($1))", [email]);
    if (result.rows.length === 0) return res.status(404).json({ message: "User tidak ditemukan" });

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Password salah" });

    const token = jwt.sign({ id_pegawai: user.id_pegawai, role: user.role }, process.env.JWT_SECRET, { expiresIn: "8h" });

    res.json({ token, role: user.role, name: user.nama, id_pegawai: user.id_pegawai });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
