# Build in the repository root: docker build -t quietinvoice .
FROM node:24.12.0-bookworm-slim AS ui
WORKDIR /ui
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
# Use explicit inputs. Do not copy developer dotenv files into a Docker layer.
COPY frontend/index.html frontend/tsconfig*.json frontend/vite.config.* ./
COPY frontend/src ./src
COPY frontend/public ./public
RUN npm run build

FROM rust:1.96-bookworm AS build
WORKDIR /src
COPY Cargo.toml Cargo.lock ./
COPY src ./src
RUN cargo build --release --locked

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /src/target/release/quietinvoice /usr/local/bin/quietinvoice
COPY web ./web
COPY --from=ui /ui/dist ./frontend/dist
ENV HOST=0.0.0.0 PORT=8789
EXPOSE 8789
USER 65532:65532
CMD ["quietinvoice"]
