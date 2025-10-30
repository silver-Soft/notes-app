// La API Backend estará disponible en el puerto 3000 del host,
// pero el frontend se sirve desde el puerto 8080.
// Como están en contenedores distintos pero en la misma red de Docker Compose
// y el puerto 3000 está mapeado al host, usamos la dirección del host.
const API_URL = 'http://localhost:3000/notes';
const notesList = document.getElementById('notesList');
const noteInput = document.getElementById('noteInput');
const messageElement = document.getElementById('message');

/**
 * Mensajes temporales para el usuario al eliminar o agregar notas.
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

        const content = document.createElement('span');
        content.className = 'note-content';
        content.textContent = note.content;

        const deleteButton = document.createElement('button');
        deleteButton.className = 'note-delete-btn';
        deleteButton.textContent = 'Eliminar';
        deleteButton.onclick = () => deleteNote(note.id); // Asigna la función de eliminación

        noteItem.appendChild(content);
        noteItem.appendChild(deleteButton);
        notesList.appendChild(noteItem);
    });
}

/**
 * Carga las notas desde el backend y las renderiza.
 */
async function loadNotes() {
    try {
        notesList.innerHTML = '<p style="text-align: center; color: #007bff;">Cargando...</p>';
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`Error al cargar notas: ${response.statusText}`);
        }

        const notes = await response.json();
        renderNotes(notes);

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
    
    // Deshabilita la entrada mientras se procesa la petición
    noteInput.disabled = true;

    try {
        const response = await fetch(API_URL, {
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
        loadNotes(); // Recarga la lista para ver la nueva nota

    } catch (error) {
        console.error('Error en addNote:', error);
        displayMessage(error.message, true);
    } finally {
        // Habilita la entrada nuevamente
        noteInput.disabled = false;
    }
}

/**
 * Elimina una nota por su ID.
 * @param {number} id - El ID de la nota a eliminar.
 */
async function deleteNote(id) {
    if (!id) return;

    // Podrías agregar una confirmación aquí si lo deseas
    // if (!confirm('¿Estás seguro de que quieres eliminar esta nota?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`Error al eliminar nota: ${response.statusText}`);
        }

        displayMessage('Nota eliminada con éxito.', false);
        loadNotes(); // Recarga la lista

    } catch (error) {
        console.error('Error en deleteNote:', error);
        displayMessage(error.message, true);
    }
}


// Carga las notas al iniciar la aplicación
window.onload = loadNotes;
