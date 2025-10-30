-- Crea la tabla 'notes' si no existe
CREATE TABLE IF NOT EXISTS notes (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Nota de bienvenida inicial
INSERT INTO notes (content) VALUES ('¡Bienvenido/a a tus notas rápidas!');
