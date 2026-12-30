FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS dev
COPY . .
EXPOSE 3000
CMD ["sh", "-c", "npm run db:migrate && npm run dev"]

FROM deps AS build
COPY . .
# lib/env.ts checks these while building. They are placeholders: the real
# values are read when the container starts.
RUN BUILD_STANDALONE=1 \
    DATABASE_URL=postgresql://build \
    BETTER_AUTH_SECRET=placeholder-used-only-during-the-build \
    BETTER_AUTH_URL=http://localhost:3000 \
    API_URL=http://localhost:8000 \
    npm run build

FROM node:24-alpine AS prod
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
