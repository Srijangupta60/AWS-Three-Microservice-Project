# Use Node.js 22 Alpine as the base image
FROM node:22-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install application dependencies
RUN npm ci --omit=dev

# Copy application source code
COPY src ./src

# Copy MEDICAP logo required for PDF receipts
COPY assets ./assets

# Expose Payment Service port
EXPOSE 5003

# Start the Payment Service
CMD ["node", "src/server.js"]