const express = require('express');
const cors = require('cors');
const db = require('./database'); // Importa las funciones de la DB

const app = express();
const PORT = 3000;

// Configuración del Middleware 
app.use(cors()); // Permite peticiones desde el frontend (puerto 8080)
app.use(express.json()); // Permite parsear el body de las peticiones como JSON

// Endpoint GET: Obtener todas las notas
app.get('/notes', async (req, res) => {
  try {
    const notes = await db.getNotes();
    res.json(notes);
  } catch (error) {
    console.error('Error al obtener notas:', error);
    // 500: Internal Server Error
    res.status(500).json({ error: 'Error al obtener notas' });
  }
});

// Endpoint POST: Crear nueva nota
app.post('/notes', async (req, res) => {
  try {
    const { content } = req.body;
    
    // Validación básica
    if (!content || content.trim() === '') {
      return res.status(400).json({ error: 'El contenido de la nota es requerido.' });
    }

    const newNote = await db.addNote(content);
    // 201: Created
    res.status(201).json(newNote); 
  } catch (error) {
    console.error('Error al crear nota:', error);
    res.status(500).json({ error: 'Error al crear nota' });
  }
});

// Endpoint DELETE: Eliminar nota por ID
app.delete('/notes/:id', async (req, res) => {
  try {
    // El ID se extrae de los parámetros de la URL
    const { id } = req.params; 
    
    // Validación de ID (debe ser un número)
    if (isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'ID de nota inválido.' });
    }

    await db.deleteNote(id);
    res.json({ message: `Nota con ID ${id} eliminada` });
  } catch (error) {
    console.error('Error al eliminar nota:', error);
    res.status(500).json({ error: 'Error al eliminar nota' });
  }
});

// Arranque del servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
