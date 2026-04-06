# Usa Node 20
FROM node:20-bullseye

# Crea directorio de la app
WORKDIR /app

# Copia package.json y package-lock.json
COPY package*.json ./

# Instala dependencias
RUN npm i

# Copia el resto del código
COPY . .

# Expone puerto (Fly lo requiere aunque no lo uses)
EXPOSE 8080

# Comando para iniciar la app
CMD ["node", "app.js"]