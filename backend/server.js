const express = require('express');
const cors = require('cors');
const db = require('./database'); // Importa las funciones de la DB

const app = express();
const PORT = 3000;

// Middleware
app.use(cors()); // Permite peticiones desde el frontend (puerto 8080)
app.use(express.json()); // Permite parsear el body de las peticiones como JSON

// Constante para el límite por página
const NOTES_PER_PAGE = 10;

// Endpoint GET: Obtener todas las notas con paginación
app.get('/notes', async (req, res) => {
  try {
    // 1. Obtener parámetros de paginación de la query
    // Si no se especifica 'page', usamos la página 1 por defecto
    const page = parseInt(req.query.page) || 1; 
    
    // El límite por página es fijo (10), pero lo pasamos por si queremos cambiarlo más tarde
    const limit = NOTES_PER_PAGE; 
    
    // 2. Calcular el desplazamiento (offset)
    const offset = (page - 1) * limit;

    // 3. Obtener las notas paginadas y el conteo total
    const [notes, totalNotes] = await Promise.all([
        db.getNotes(limit, offset), // Notas para la página actual
        db.countNotes()           // Conteo total para calcular el número de páginas
    ]);

    // 4. Calcular el número total de páginas
    const totalPages = Math.ceil(totalNotes / limit);

    // 5. Devolver la respuesta con los datos de paginación
    res.json({
        notes: notes,
        currentPage: page,
        totalPages: totalPages,
        totalNotes: totalNotes
    });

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

// Inicio del servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
