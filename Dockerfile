FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build

WORKDIR /src

COPY VibrationSensorsWeb.csproj ./
RUN dotnet restore VibrationSensorsWeb.csproj

COPY . .

RUN dotnet publish VibrationSensorsWeb.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final

WORKDIR /app

COPY --from=build /app/publish .

ENV PORT=10000

EXPOSE 10000

ENTRYPOINT ["dotnet", "VibrationSensorsWeb.dll"]