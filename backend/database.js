const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432 // Puerto por defecto de PostgreSQL
});

// Mensaje de conexión exitosa
pool.on('connect', () => {
    console.log('Conectado exitosamente a la base de datos PostgreSQL.');
});

// Función para obtener todas las notas ordenadas por fecha de creación
async function getNotes() {
  const result = await pool.query('SELECT * FROM notes ORDER BY created_at DESC');
  return result.rows;
}

// Función para agregar una nueva nota
async function addNote(content) {
  const result = await pool.query(
    'INSERT INTO notes (content) VALUES ($1) RETURNING *',
    [content]
  );
  return result.rows[0];
}

// Función para eliminar una nota por su ID
async function deleteNote(id) {
  await pool.query('DELETE FROM notes WHERE id = $1', [id]);
}

module.exports = {
  getNotes,
  addNote,
  deleteNote
};
