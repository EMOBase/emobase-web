# Build Stage
FROM node:22 AS build
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the application
COPY . .

# Build the project with increased memory for Vite
ENV NODE_OPTIONS="--max-old-space-size=4096"
RUN npm run build

# Drop dev-only packages before the runtime stage copies node_modules: the
# icon generator (@material-symbols/svg-*), Storybook, prettier and the type
# tools are build/development-only and only bloat the served image.
RUN npm prune --omit=dev

# Runtime Stage
FROM node:22-slim AS runtime
WORKDIR /app

# Copy built files from the build stage
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json

# Environment variables
ENV HOST=0.0.0.0
ENV PORT=8080
EXPOSE 8080

# Start the application
CMD ["node", "./dist/server/entry.mjs"]
