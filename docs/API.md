# Gold Futures Real-time API Documentation

## Overview

The Gold Futures Real-time API provides comprehensive access to real-time gold prices, historical data, and market information from multiple data sources including Alpha Vantage, Finnhub, and IEX Cloud.

## Base URL

```
http://localhost:4001/api-docs
```

## Authentication

Currently, no authentication is required. Rate limiting is applied (100 requests per minute per IP).

## Rate Limiting

- **Limit**: 100 requests per minute per IP
- **Window**: 60 seconds
- **Response**: 429 Too Many Requests when exceeded

## Data Sources

- **Alpha Vantage**: Gold spot prices (XAUUSD)
- **Finnhub**: Gold futures (GC)
- **IEX Cloud**: Gold ETFs (GLD, GOLD)

## Supported Symbols

| Symbol | Description |
|--------|-------------|
| `GC` | Gold Futures (COMEX) |
| `XAUUSD` | Gold Spot Price (USD) |
| `GOLD` | Gold ETF |
| `GLD` | SPDR Gold Trust |

## Endpoints

### Health Check

#### GET /health

Basic health check endpoint.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "uptime": 3600,
  "version": "1.0.0",
  "environment": "development"
}
```

#### GET /health/detailed

Detailed health check including database, memory, and CPU status.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "uptime": 3600,
  "version": "1.0.0",
  "environment": "development",
  "services": {
    "database": {
      "status": "OK",
      "state": 1,
      "message": "Connected"
    },
    "memory": {
      "status": "OK",
      "usage": {
        "rss": "45 MB",
        "heapTotal": "20 MB",
        "heapUsed": "15 MB",
        "external": "5 MB"
      }
    },
    "cpu": {
      "status": "OK",
      "usage": {
        "user": 1000000,
        "system": 500000
      }
    }
  }
}
```

### Gold Price Data

#### GET /current

Get current gold price.

**Query Parameters:**
- `symbol` (optional): Gold symbol (default: XAUUSD)
- `source` (optional): Data source filter

**Example Request:**
```
GET /api/v1/gold/current?symbol=XAUUSD
```

**Response:**
```json
{
  "success": true,
  "data": {
    "symbol": "XAUUSD",
    "price": 2045.50,
    "change": 12.30,
    "changePercent": 0.60,
    "lastUpdate": "2024-01-01T12:00:00.000Z",
    "source": "Alpha Vantage"
  },
  "cached": false
}
```

#### GET /:symbol

Get gold price by specific symbol.

**Path Parameters:**
- `symbol`: Gold symbol (GC, XAUUSD, GOLD, GLD)

**Example Request:**
```
GET /api/v1/gold/GC
```

**Response:**
```json
{
  "success": true,
  "data": {
    "symbol": "GC",
    "price": 2045.50,
    "change": 12.30,
    "changePercent": 0.60,
    "high": 2050.00,
    "low": 2035.00,
    "open": 2040.00,
    "previousClose": 2033.20,
    "lastUpdate": "2024-01-01T12:00:00.000Z",
    "source": "Finnhub"
  }
}
```

### Historical Data

#### GET /historical/:symbol

Get historical gold price data.

**Path Parameters:**
- `symbol`: Gold symbol

**Query Parameters:**
- `days` (optional): Number of days (1-365, default: 30)
- `startDate` (optional): Start date (ISO 8601 format)
- `endDate` (optional): End date (ISO 8601 format)

**Example Request:**
```
GET /api/v1/gold/historical/XAUUSD?days=7
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "date": "2024-01-01",
      "open": 2040.00,
      "high": 2050.00,
      "low": 2035.00,
      "close": 2045.50
    }
  ],
  "symbol": "XAUUSD",
  "days": 7
}
```

### Database Queries

#### GET /db/:symbol

Get gold price data from database.

**Path Parameters:**
- `symbol`: Gold symbol

**Query Parameters:**
- `limit` (optional): Number of records (1-100, default: 10)

**Example Request:**
```
GET /api/v1/gold/db/XAUUSD?limit=5
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "symbol": "XAUUSD",
      "price": 2045.50,
      "change": 12.30,
      "changePercent": 0.60,
      "source": "Alpha Vantage",
      "timestamp": "2024-01-01T12:00:00.000Z"
    }
  ],
  "count": 5
}
```

#### GET /db/historical/:symbol

Get historical data from database.

**Path Parameters:**
- `symbol`: Gold symbol

**Query Parameters:**
- `days` (optional): Number of days (default: 30)
- `startDate` (optional): Start date (ISO 8601 format)
- `endDate` (optional): End date (ISO 8601 format)

**Example Request:**
```
GET /api/v1/gold/db/historical/XAUUSD?days=30
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "symbol": "XAUUSD",
      "date": "2024-01-01",
      "open": 2040.00,
      "high": 2050.00,
      "low": 2035.00,
      "close": 2045.50,
      "source": "Alpha Vantage"
    }
  ],
  "symbol": "XAUUSD",
  "count": 30
}
```

### Statistics

#### GET /stats/:symbol

Get price statistics for a symbol.

**Path Parameters:**
- `symbol`: Gold symbol

**Query Parameters:**
- `days` (optional): Number of days (default: 30)

**Example Request:**
```
GET /api/v1/gold/stats/XAUUSD?days=30
```

**Response:**
```json
{
  "success": true,
  "data": {
    "avgClose": 2040.25,
    "maxClose": 2050.00,
    "minClose": 2030.50,
    "avgVolume": 1000000,
    "totalRecords": 30
  },
  "symbol": "XAUUSD",
  "days": 30
}
```

### Utility Endpoints

#### GET /symbols

Get available gold symbols.

**Response:**
```json
{
  "success": true,
  "symbols": {
    "GC": "Gold Futures (COMEX)",
    "XAUUSD": "Gold Spot Price (USD)",
    "GOLD": "Gold ETF",
    "GLD": "SPDR Gold Trust"
  }
}
```

#### DELETE /cache

Clear API cache.

**Response:**
```json
{
  "success": true,
  "message": "Cache cleared successfully"
}
```

## WebSocket API

Connect to `ws://localhost:8080` for real-time updates.

### Connection

```javascript
const ws = new WebSocket('ws://localhost:8080');

ws.on('open', () => {
  console.log('Connected to Gold Futures WebSocket');
});

ws.on('message', (data) => {
  const message = JSON.parse(data);
  if (message.type === 'gold_data') {
    console.log('Gold Price:', message.data.price);
  }
});
```

### Message Format

```json
{
  "type": "gold_data",
  "data": {
    "symbol": "XAUUSD",
    "price": 2045.50,
    "change": 12.30,
    "changePercent": 0.60,
    "source": "Alpha Vantage",
    "lastUpdate": "2024-01-01T12:00:00.000Z"
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": "Error message description"
}
```

### HTTP Status Codes

- `200`: Success
- `400`: Bad Request (validation error)
- `404`: Not Found
- `429`: Too Many Requests (rate limit exceeded)
- `500`: Internal Server Error

### Validation Errors

```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "symbol",
      "message": "Invalid gold symbol. Must be one of: GC, XAUUSD, GOLD, GLD"
    }
  ]
}
```

## Usage Examples

### JavaScript/Node.js

```javascript
const axios = require('axios');

// Get current gold price
const response = await axios.get('http://localhost:3000/api/v1/gold/current');
console.log('Gold Price:', response.data.data.price);

// Get historical data
const historical = await axios.get('http://localhost:3000/api/v1/gold/historical/XAUUSD?days=7');
console.log('7-day history:', historical.data.data);
```

### Python

```python
import requests

# Get current gold price
response = requests.get('http://localhost:3000/api/v1/gold/current')
data = response.json()
print(f"Gold Price: ${data['data']['price']}")

# Get historical data
historical = requests.get('http://localhost:3000/api/v1/gold/historical/XAUUSD?days=7')
print(f"7-day history: {historical.json()['data']}")
```

### cURL

```bash
# Get current gold price
curl http://localhost:3000/api/v1/gold/current

# Get gold futures data
curl http://localhost:3000/api/v1/gold/GC

# Get historical data
curl "http://localhost:3000/api/v1/gold/historical/XAUUSD?days=30"
```

## Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# API Keys
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key
FINNHUB_API_KEY=your_finnhub_api_key
IEX_CLOUD_API_KEY=your_iex_cloud_api_key

# Database
MONGODB_URI=mongodb://localhost:27017/gold_futures_api

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# Cache
CACHE_DURATION=60000
GOLD_DATA_REFRESH_INTERVAL=30000
```

## Monitoring and Logging

- **Health Check**: `/api/v1/gold/health`
- **API Status**: `/api/v1/gold/health/api`
- **Logs**: Stored in `logs/` directory
- **Database Logs**: Stored in MongoDB `apilogs` collection

## Support

For issues and questions:
1. Check the health endpoints
2. Verify your API keys are correct
3. Check the server logs
4. Ensure you're within rate limits

---

**Happy Trading! 📈💰**
