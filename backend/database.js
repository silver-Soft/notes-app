const { Pool } = require('pg');

// Configuración de la conexión utilizando variables de entorno de Docker Compose
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432 // Puerto por defecto de PostgreSQL
});

// Mensaje de conexión al inicio
pool.on('connect', () => {
    console.log('Conectado exitosamente a la base de datos PostgreSQL.');
});

// Función para obtener todas las notas con paginación
async function getNotes(limit = 10, offset = 0) {
  // Se añaden LIMIT y OFFSET a la consulta SQL
  const result = await pool.query(
    'SELECT id, content, created_at FROM notes ORDER BY created_at DESC LIMIT $1 OFFSET $2',
    [limit, offset]
  );
  return result.rows;
}

// Función para contar el total de notas (necesario para la paginación)
async function countNotes() {
    const result = await pool.query('SELECT COUNT(*) FROM notes');
    // El resultado es un string, lo convertimos a número entero
    return parseInt(result.rows[0].count, 10);
}


// Función para agregar una nueva nota
async function addNote(content) {
  const result = await pool.query(
    'INSERT INTO notes (content) VALUES ($1) RETURNING *',
    [content]
  );
  return result.rows[0];
}

// Función para eliminar una nota
async function deleteNote(id) {
  // Aseguramos que se elimine por ID
  await pool.query('DELETE FROM notes WHERE id = $1', [id]);
}

module.exports = {
  getNotes,
  countNotes, // Exportamos la nueva función
  addNote,
  deleteNote
};
