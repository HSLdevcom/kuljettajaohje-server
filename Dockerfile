FROM hsldevcom/infodevops-docker-base-images:1.1.0-24-node AS production

ENV WORK=/opt/kuljettajaohje-server
ENV NODE_ENV=production

RUN mkdir -p ${WORK} && chown node:node ${WORK}
WORKDIR ${WORK}
USER node

# Install app dependencies
COPY --chown=node:node package.json package-lock.json ${WORK}/
RUN npm ci --omit=dev && npm cache clean --force

COPY --chown=node:node . ${WORK}

# Defaults baked into the image (ALLOWED_ORIGINS, PORT). Connection strings and
# ADMIN_PASSWORD come from the runtime environment.
COPY --chown=node:node .env.production ${WORK}/.env

EXPOSE 3001

CMD ["node", "-r", "dotenv/config", "app.js"]
