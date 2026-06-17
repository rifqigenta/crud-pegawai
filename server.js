const express = require("express");
const cors = require("cors");
const authCtrl = require("./controllers/authController");
const crudCtrl = require("./controllers/crudController");
const gajiCtrl = require("./controllers/gajiController");
const { verifyToken, isAdmin } = require("./middleware/auth");

const app = express();
app.use(cors());
app.use(express.json());

// Auth
app.post("/api/login", authCtrl.login);

app.get("/api/pegawai", verifyToken, crudCtrl.getAllPegawai);
app.post("/api/pegawai", verifyToken, isAdmin, crudCtrl.createPegawai);

// Payroll Endpoint
app.get("/api/pegawai/:id/gaji", verifyToken, gajiCtrl.getRekapGajiPegawai);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
