# Step 1: Use Nginx to serve the pre-built Angular frontend (SSR optional)
FROM nginx:alpine

# Set working directory to Nginx's root directory
WORKDIR /usr/share/nginx/html

# Accept build-time ARG for folder name
ARG FOLDER_NAME

# Copy SSR output (browser build only)
COPY dist/${FOLDER_NAME}/browser ./ 

# Copy custom Nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]