ARG DOTNET_VERSION=10.0

FROM mcr.microsoft.com/dotnet/sdk:${DOTNET_VERSION} AS build
WORKDIR /src

COPY NetGeo.csproj ./
RUN dotnet restore NetGeo.csproj

COPY . .
RUN dotnet publish NetGeo.csproj -c Release --no-restore -o /publish

FROM mcr.microsoft.com/dotnet/aspnet:${DOTNET_VERSION}
WORKDIR /app

COPY --from=build /publish/ ./
COPY --from=build /src/frontend/ ./frontend/

ENV ASPNETCORE_URLS=http://0.0.0.0:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "NetGeo.dll"]