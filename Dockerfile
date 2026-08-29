FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build --if-present
EXPOSE 8000 3000 3001 3002 3003 3004 3005 3006 3007
CMD ["npm", "start"]
