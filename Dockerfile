FROM node:22-alpine as FirstStep

WORKDIR /vinyl-store

COPY package*.json ./

RUN npm install

COPY . .
RUN npm run build


FROM node:22-alpine as SecondStep

WORKDIR /vinyl-store

COPY package*.json ./
RUN npm install --omit=dev

COPY --from=FirstStep /vinyl-store/dist ./dist
COPY --from=FirstStep /vinyl-store/scripts ./scripts

CMD [ "node", "dist/main.js" ]

