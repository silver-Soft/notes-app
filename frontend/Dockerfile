# Usar una imagen base ligera de nginx para servir archivos estáticos
FROM nginx:alpine

# Copiar todos los archivos estáticos al directorio de nginx
COPY index.html /usr/share/nginx/html/
COPY styles.css /usr/share/nginx/html/
COPY app.js /usr/share/nginx/html/

# Exponer el puerto 80 (puerto por defecto de Nginx)
EXPOSE 80

# Comando para iniciar nginx (se ejecuta por defecto)
CMD ["nginx", "-g", "daemon off;"]
