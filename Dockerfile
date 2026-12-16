FROM node:26-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY demo/ ./demo/
COPY index.html main.tsx style.css Office.tsx office.css Simulation.tsx simulation.css journeys.ts ./
RUN npx vite build
FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY server.py office.py ./
COPY --from=build /app/dist dist
CMD ["sh","-c","exec uvicorn server:app --host 0.0.0.0 --port ${PORT:-8000}"]
