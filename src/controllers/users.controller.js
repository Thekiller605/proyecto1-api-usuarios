const pool = require("../config/db");

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

async function listUsers(req, res) {
  const [rows] = await pool.query(
    "SELECT id, nombre, email, created_at, updated_at FROM usuarios ORDER BY id DESC"
  );
  res.json(rows);
}

async function getUserById(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: "ID inválido" });

  const [rows] = await pool.query(
    "SELECT id, nombre, email, created_at, updated_at FROM usuarios WHERE id = ?",
    [id]
  );

  if (rows.length === 0) return res.status(404).json({ message: "Usuario no encontrado" });
  res.json(rows[0]);
}

async function createUser(req, res) {
  const { nombre, email } = req.body || {};

  if (!nombre || !email) {
    return res.status(400).json({ message: "nombre y email son obligatorios" });
  }

  try {
    const [result] = await pool.query("INSERT INTO usuarios (nombre, email) VALUES (?, ?)", [
      nombre,
      email
    ]);

    const [rows] = await pool.query(
      "SELECT id, nombre, email, created_at, updated_at FROM usuarios WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    if (err && err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "El email ya existe" });
    }
    throw err;
  }
}

async function updateUser(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: "ID inválido" });

  const { nombre, email } = req.body || {};

  if (!nombre || !email) {
    return res.status(400).json({ message: "nombre y email son obligatorios" });
  }

  try {
    const [result] = await pool.query("UPDATE usuarios SET nombre = ?, email = ? WHERE id = ?", [
      nombre,
      email,
      id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const [rows] = await pool.query(
      "SELECT id, nombre, email, created_at, updated_at FROM usuarios WHERE id = ?",
      [id]
    );

    res.json(rows[0]);
  } catch (err) {
    if (err && err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "El email ya existe" });
    }
    throw err;
  }
}

async function deleteUser(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: "ID inválido" });

  const [result] = await pool.query("DELETE FROM usuarios WHERE id = ?", [id]);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Usuario no encontrado" });
  }

  res.status(204).send();
}

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
