FROM node:26-alpine
# The date keys the build cache so this layer installs today's OS fixes; AppJet keeps it current on deploy.
RUN echo "os-refresh 2026-12-05" && apk upgrade --no-cache
# PostgreSQL is bundled so the site runs with a real database even when no
# external DATABASE_URL is configured (see docker/entrypoint.sh).
RUN apk add --no-cache postgresql17 postgresql17-client || apk add --no-cache postgresql postgresql-client
WORKDIR /app
COPY . .
# Drop anything copied from a developer machine and install cleanly for Alpine/musl.
RUN rm -rf node_modules .next .pgdata && npm ci
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate && npm run build
ENV PORT=3000 STORAGE_DRIVER=local
EXPOSE 3000
# PostgreSQL's initdb and pg_ctl resolve the effective UID, so the runtime user
# needs a real passwd entry rather than a bare numeric UID.
RUN addgroup -g 10001 -S appjet \
 && adduser -u 10001 -S -D -G appjet -h /home/appjet -s /bin/sh appjet \
 && mkdir -p /app/.pgdata /app/public/uploads /home/appjet \
 && chown -R 10001:10001 /app /home/appjet
ENV HOME=/home/appjet
USER 10001:10001
# next start binds 0.0.0.0 and honours $PORT.
ENTRYPOINT ["/bin/sh", "/app/docker/entrypoint.sh"]
CMD ["npm", "start"]
