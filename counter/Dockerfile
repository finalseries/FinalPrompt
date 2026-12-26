# Built from the root of the repository: docker build -f counter/Dockerfile .
FROM node:24-alpine
WORKDIR /app
COPY counter/server.mjs counter/store.mjs counter/
COPY src/lib/post.js src/lib/
COPY prompts prompts
RUN mkdir /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "counter/server.mjs"]
