## Run with Docker

NetGeo uses a multi-stage Docker build. The .NET SDK builds the app,
and the ASP.NET Core runtime image serves the API and frontend together.

```bash
docker build -t netgeo .
docker run --rm -p 127.0.0.1:8080:8080 netgeo
```

Open http://localhost:8080 and look up `8.8.8.8`.
