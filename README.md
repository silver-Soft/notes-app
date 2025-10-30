Notas Rápidas con Docker (Stack: Nginx, Node.js/Express, PostgreSQL)

Este es un proyecto de aplicación web simple que permite a los usuarios agregar, ver y eliminar notas, persistiendo los datos en una base de datos PostgreSQL, todo orquestado mediante Docker Compose.

Arquitectura

El proyecto consta de tres servicios principales:

database: Un contenedor de PostgreSQL para el almacenamiento persistente de las notas.

backend: Una API REST construida con Node.js y Express que se comunica con la base de datos. Expone los endpoints /notes.

frontend: Una interfaz de usuario simple (HTML, CSS, JS puro) servida por Nginx, que consume la API del backend.

Ejecución del Proyecto

Asegúrate de tener Docker y Docker Compose instalados en tu sistema.

Clonar/Crear los archivos: Crea la estructura de directorios y los archivos generados en este plano.

Construir y Ejecutar los contenedores:

# Desde la carpeta raíz (donde está docker-compose.yml)
docker-compose up --build -d


up: Inicia los servicios.

--build: Construye las imágenes desde cero (necesario la primera vez o si modificas los Dockerfiles).

-d: Ejecuta los contenedores en modo "detached" (en segundo plano).

Acceder a la Aplicación:

Frontend: Abre tu navegador y navega a http://localhost:8080

Backend API: La API está disponible en http://localhost:3000/notes

Comandos Útiles:

# Detener y eliminar los contenedores, redes y volúmenes (excepto los volúmenes persistentes)
docker-compose down 

# Detener y eliminar los contenedores y redes
docker-compose stop 

# Ver logs en tiempo real
docker-compose logs -f
