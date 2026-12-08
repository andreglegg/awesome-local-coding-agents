FROM node:22-bookworm-slim@sha256:d20a7b8b4184bf74fe77499b5460a3d69e582bc733d50287e40c3fe791764851
WORKDIR /app
COPY benchmarks/remote/candidate-probe.mjs /app/candidate-probe.mjs
ENTRYPOINT ["/usr/local/bin/node", "/app/candidate-probe.mjs"]
