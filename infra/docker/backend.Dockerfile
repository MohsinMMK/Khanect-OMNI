FROM golang:1.23-alpine AS builder
WORKDIR /app
COPY services/backend/ ./
RUN go build -o /omni-backend .

FROM alpine:3.20
RUN apk --no-cache add ca-certificates
COPY --from=builder /omni-backend /omni-backend
EXPOSE 4000
CMD ["/omni-backend"]
