FROM caddy:latest

EXPOSE 5000
WORKDIR /app/html

COPY . /app/html

ENTRYPOINT ["caddy", "file-server",  "--listen", ":5000"]
