FROM node:18-alpine

WORKDIR /app

COPY src ./src

RUN npm init -y \
 && npm install express pg axios

EXPOSE 3000

CMD ["node", "src/index.js"]