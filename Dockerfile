FROM node:20-slim

# Install build tools needed for better-sqlite3 native compilation
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install root deps (concurrently etc.)
COPY package*.json ./
RUN npm install

# Install server deps (compiles better-sqlite3 with Node 20 + Python 3)
COPY server/package*.json ./server/
RUN npm install --prefix server

# Install and build client
COPY client/package*.json ./client/
RUN npm install --prefix client
COPY client/ ./client/
RUN npm run build --prefix client

# Copy remaining server source
COPY server/ ./server/

EXPOSE 3001

CMD ["sh", "-c", "node server/seed.js && node server/index.js"]
