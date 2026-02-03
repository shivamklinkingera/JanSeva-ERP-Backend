# MongoDB Setup Instructions

## Option 1: Local MongoDB Installation

### Windows:
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Install MongoDB with default settings
3. Start MongoDB service:
 ```cmd
 net start MongoDB
 ```
4. Verify installation:
 ```cmd
 mongo --version
 ```

### Alternative: MongoDB Compass (GUI)
1. Download MongoDB Compass from https://www.mongodb.com/try/download/compass
2. Connect to `mongodb://localhost:27017`

## Option 2: MongoDB Atlas (Cloud - Recommended)

1. Go to https://www.mongodb.com/atlas
2. Create free account and cluster
3. Get connection string (replace username/password)
4. Update `.env` file:
 ```
 MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/janseva_erp
 ```

## Option 3: Docker (Quick Setup)

```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## After MongoDB Setup:

1. Update `.env` with correct MongoDB URI
2. Install dependencies: `npm install`
3. Run seed script: `node seed_demo_mongodb.js`
4. Start server: `npm start`

## Test Connection:

```bash
node -e "require('./src/config/database')()"
```