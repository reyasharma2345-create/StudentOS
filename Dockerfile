FROM node:24-slim AS ui
WORKDIR /ui
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home student && mkdir /data && chown student /data
COPY backend/*.py backend/schema.sql ./backend/
COPY --from=ui /ui/dist/ ./frontend/dist/
ENV STUDENTOS_DATA=/data PYTHONDONTWRITEBYTECODE=1
USER student
EXPOSE 8000
CMD ["uvicorn","main:server","--app-dir","backend","--host","0.0.0.0","--port","8000"]
