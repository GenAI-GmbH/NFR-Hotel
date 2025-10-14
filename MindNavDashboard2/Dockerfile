# Use Nginx to serve a non-SSR Angular dashboard
FROM nginx:alpine

# Accept build-time folder name
ARG FOLDER_NAME

# Create folder (optional safeguard)
RUN mkdir -p /usr/share/nginx/html

# Copy normal Angular build output
COPY dist/${FOLDER_NAME}/ /usr/share/nginx/html/

# Copy Nginx routing config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
