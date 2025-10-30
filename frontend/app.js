// La API Backend estará disponible en el puerto 3000 del host
const API_BASE_URL = 'http://localhost:3000/notes';
const notesList = document.getElementById('notesList');
const noteInput = document.getElementById('noteInput');
const messageElement = document.getElementById('message');
const paginationContainer = document.getElementById('pagination');

// Estado de la paginación
let currentPage = 1;
const NOTES_PER_PAGE = 10; // Debe coincidir con el backend

/**
 * Formatea la fecha de la base de datos a un formato legible.
 * @param {string} dateString - Fecha en formato ISO de la DB.
 * @returns {string} Fecha y hora formateada.
 */
function formatNoteDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
    };
    return date.toLocaleDateString('es-ES', options);
}

/**
 * Muestra un mensaje temporal en la interfaz de usuario.
 * @param {string} text - El texto del mensaje.
 * @param {boolean} isError - Si es un mensaje de error.
 */
function displayMessage(text, isError = false) {
    messageElement.textContent = text;
    messageElement.style.color = isError ? '#dc3545' : '#28a745';
    // Limpia el mensaje después de 3 segundos
    setTimeout(() => {
        messageElement.textContent = '';
    }, 3000);
}

/**
 * Renderiza los botones de paginación.
 * @param {number} totalPages - Número total de páginas.
 */
function renderPagination(totalPages) {
    paginationContainer.innerHTML = '';
    
    if (totalPages <= 1) return;

    // Botón Anterior
    const prevButton = document.createElement('button');
    prevButton.textContent = 'Anterior';
    prevButton.disabled = currentPage === 1;
    prevButton.onclick = () => {
        if (currentPage > 1) {
            goToPage(currentPage - 1);
        }
    };
    paginationContainer.appendChild(prevButton);

    // Indicador de página (solo muestra el número de página actual)
    const pageIndicator = document.createElement('span');
    pageIndicator.textContent = `Página ${currentPage} de ${totalPages}`;
    pageIndicator.className = 'page-indicator';
    paginationContainer.appendChild(pageIndicator);
    
    // Botón Siguiente
    const nextButton = document.createElement('button');
    nextButton.textContent = 'Siguiente';
    nextButton.disabled = currentPage === totalPages;
    nextButton.onclick = () => {
        if (currentPage < totalPages) {
            goToPage(currentPage + 1);
        }
    };
    paginationContainer.appendChild(nextButton);
}


/**
 * Renderiza todas las notas en la interfaz.
 * @param {Array<Object>} notes - La lista de objetos de notas.
 */
function renderNotes(notes) {
    notesList.innerHTML = ''; // Limpia la lista actual

    if (notes.length === 0) {
        notesList.innerHTML = '<p style="text-align: center; color: #6c757d;">Aún no tienes notas. ¡Agrega una!</p>';
        return;
    }

    notes.forEach(note => {
        const noteItem = document.createElement('div');
        noteItem.className = 'note-item';
        noteItem.setAttribute('data-id', note.id);

        // Contenedor principal de la nota
        const noteContentWrapper = document.createElement('div');
        noteContentWrapper.className = 'note-content-wrapper';

        // Elemento de fecha
        const dateSpan = document.createElement('span');
        dateSpan.className = 'note-date';
        // Usamos la función de formato
        dateSpan.textContent = formatNoteDate(note.created_at); 

        // Contenido de la nota
        const content = document.createElement('p');
        content.className = 'note-content';
        content.textContent = note.content;

        noteContentWrapper.appendChild(dateSpan);
        noteContentWrapper.appendChild(content);

        const deleteButton = document.createElement('button');
        deleteButton.className = 'note-delete-btn';
        deleteButton.textContent = 'Eliminar';
        deleteButton.onclick = () => deleteNote(note.id); // Asigna la función de eliminación

        noteItem.appendChild(noteContentWrapper);
        noteItem.appendChild(deleteButton);
        notesList.appendChild(noteItem);
    });
}

/**
 * Navega a una página específica y recarga las notas.
 * @param {number} page - El número de página al que ir.
 */
function goToPage(page) {
    currentPage = page;
    loadNotes(currentPage);
}


/**
 * Carga las notas desde el backend con paginación y las renderiza.
 * @param {number} page - La página a cargar (por defecto, la actual).
 */
async function loadNotes(page = currentPage) {
    currentPage = page; // Actualiza el estado de la página actual
    const url = `${API_BASE_URL}?page=${page}&limit=${NOTES_PER_PAGE}`;

    try {
        notesList.innerHTML = '<p style="text-align: center; color: #007bff;">Cargando...</p>';
        paginationContainer.innerHTML = ''; // Limpiar paginación mientras carga

        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Error al cargar notas: ${response.statusText}`);
        }

        const data = await response.json();
        
        // 1. Renderiza las notas
        renderNotes(data.notes);
        
        // 2. Renderiza los botones de paginación
        renderPagination(data.totalPages);

    } catch (error) {
        console.error('Error en loadNotes:', error);
        notesList.innerHTML = '<p style="text-align: center; color: #dc3545;">Error al conectar con el servidor de notas.</p>';
    }
}

/**
 * Agrega una nueva nota enviándola al backend.
 */
async function addNote() {
    const content = noteInput.value.trim();

    if (!content) {
        displayMessage('El campo de nota no puede estar vacío.', true);
        return;
    }
    
    noteInput.disabled = true;

    try {
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content: content })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Error desconocido al crear la nota.');
        }

        displayMessage('Nota agregada con éxito.', false);
        noteInput.value = ''; // Limpia el input
        
        // Al agregar una nueva nota, volvemos a la primera página para verla
        goToPage(1); 

    } catch (error) {
        console.error('Error en addNote:', error);
        displayMessage(error.message, true);
    } finally {
        noteInput.disabled = false;
    }
}

/**
 * Elimina una nota por su ID.
 * @param {number} id - El ID de la nota a eliminar.
 */
async function deleteNote(id) {
    if (!id) return;

    try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`Error al eliminar nota: ${response.statusText}`);
        }

        displayMessage('Nota eliminada con éxito.', false);
        // Recarga la página actual después de eliminar
        loadNotes(currentPage); 

    } catch (error) {
        console.error('Error en deleteNote:', error);
        displayMessage(error.message, true);
    }
}


// Carga las notas al iniciar la aplicación
window.onload = () => loadNotes(currentPage);
