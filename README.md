# Bouziri Docker — Music Providers

Top Songs aggregator built with Hono, TypeScript, and Docker, refactored from a single hardcoded fetch into a `MusicProvider` interface with a Factory registry.

## Class / Architecture Diagram

![Class Diagram](./diagram.png)

## Run

```bash
docker build -t music-app .
docker run --rm -it --init -p 3000:3000 music-app
```
