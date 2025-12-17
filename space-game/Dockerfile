# Use a lightweight web server image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy game files
COPY . .

# Configure npm to use the updated Artifactory registry
RUN npm config set registry https://health.artifactory.tio.systems/artifactory/api/npm/npm-default-virtual/

# Install a simple static server
RUN npm install -g serve

# Expose port 8080
EXPOSE 8080

# Start the static server
CMD ["serve", "-s", ".", "-l", "8080"]
