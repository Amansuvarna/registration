FROM php:8.2-apache
COPY . /var/www/html/
# Render/Railway/Fly provide $PORT; default to 80 for local runs
RUN sed -i 's/Listen 80/Listen ${PORT}/' /etc/apache2/ports.conf \
 && sed -i 's/:80/:${PORT}/' /etc/apache2/sites-available/000-default.conf
ENV PORT=80
EXPOSE 80
