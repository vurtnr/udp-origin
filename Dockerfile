FROM bizdevops-crepo.trinasolar.com/g6ac9f/docker-public/distributed-nginx:0.0.1

ENV LANG="zh_CN.UTF-8"

COPY dist/udp-platform-web  /usr/share/nginx/html/udp-platform-web
COPY env.sh  /env.sh

COPY default.conf    /etc/nginx/conf.d/

COPY entrypoint.sh /entrypoint.sh
COPY function.sh /function.sh
RUN chmod +x /entrypoint.sh /function.sh /env.sh
ENTRYPOINT ["/entrypoint.sh"]
