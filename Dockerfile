FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY lib ./lib
COPY data ./data
COPY README.md ./README.md

EXPOSE 3030

CMD ["npm", "start"]
