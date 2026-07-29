// To run this script locally:
// DB_URL="mongodb://localhost:27017/social-media" node test-local.js

const { handler } = require('./index');

// Replace with a valid test userId from your local database
const testUserId = "6a6488d0e212ff12a4c5ecc8"; 

const mockS3Event = {
  Records: [
    {
      s3: {
        bucket: {
          name: "my-social-media-bucket"
        },
        object: {
          // Mock S3 Key correctly formatted with the userId
          key: `users/${testUserId}/1712492193-somehash-profilepic.jpg`,
          size: 1024
        }
      }
    }
  ]
};

async function runLocalTest() {
  console.log("🚀 Starting local Lambda simulation...");
  try {
    await handler(mockS3Event);
    console.log("✅ Simulation complete.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Simulation failed:", error);
    process.exit(1);
  }
}

runLocalTest();
