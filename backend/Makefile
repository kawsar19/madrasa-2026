.PHONY: help build run stop logs clean dev prod

help: ## Show this help message
	@echo "🐳 Madrasa Backend Docker Commands"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'

build: ## Build Docker image
	@echo "🏗️  Building Docker image..."
	@docker build -t madrasa-backend:latest .
	@echo "✅ Build complete!"

run: ## Run container with Railway database
	@echo "🚀 Starting container..."
	@docker stop madrasa-backend 2>/dev/null || true
	@docker rm madrasa-backend 2>/dev/null || true
	@docker run -d \
		-p 8000:8000 \
		-e DATABASE_URL="postgresql://postgres:IXNzHRRkbGSzPlKvPlrFMsZSCUkRkNzQ@caboose.proxy.rlwy.net:32347/railway" \
		-e JWT_SECRET="madrasa-jwt-secret-production-2024" \
		-e NODE_ENV="production" \
		--name madrasa-backend \
		madrasa-backend:latest
	@echo "✅ Container started!"
	@echo "📊 View logs: make logs"

stop: ## Stop container
	@echo "🛑 Stopping container..."
	@docker stop madrasa-backend
	@docker rm madrasa-backend
	@echo "✅ Container stopped!"

logs: ## View container logs
	@docker logs -f madrasa-backend

clean: ## Remove container and image
	@echo "🧹 Cleaning up..."
	@docker stop madrasa-backend 2>/dev/null || true
	@docker rm madrasa-backend 2>/dev/null || true
	@docker rmi madrasa-backend:latest 2>/dev/null || true
	@echo "✅ Cleaned!"

dev: ## Start development environment (docker-compose)
	@echo "🛠️  Starting development environment..."
	@docker-compose up -d
	@echo "✅ Development environment running!"
	@echo "Backend: http://localhost:8000"
	@echo "Database: localhost:5432"

prod: ## Start production environment
	@echo "🚀 Starting production environment..."
	@docker-compose -f docker-compose.prod.yml up -d
	@echo "✅ Production environment running!"

restart: ## Restart container
	@docker restart madrasa-backend
	@echo "✅ Container restarted!"

status: ## Check container status
	@docker ps -a | grep madrasa-backend || echo "Container not running"

shell: ## Open shell in container
	@docker exec -it madrasa-backend sh

test: ## Test API endpoint
	@echo "Testing health endpoint..."
	@curl -s http://localhost:8000/health | jq .

