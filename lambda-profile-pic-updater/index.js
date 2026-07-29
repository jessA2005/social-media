const { MongoClient, ObjectId } = require('mongodb');

// Store the connection outside the handler for reuse in warm invocations
let cachedClient = null;

async function connectToDatabase() {
  if (cachedClient) return cachedClient;
  
  // Connect using environment variable
  const uri = process.env.DB_URL; 
  if (!uri) {
    throw new Error("DB_URL environment variable is missing");
  }

  const client = new MongoClient(uri);
  await client.connect();
  cachedClient = client;
  return client;
}

exports.handler = async (event) => {
  console.log("Received S3 event:", JSON.stringify(event, null, 2));

  try {
    for (const record of event.Records) {
      // Decode the S3 object key replacing '+' with spaces and decoding URI components
      const rawKey = record.s3.object.key;
      const key = decodeURIComponent(rawKey.replace(/\+/g, ' '));
      console.log(`Processing S3 Object Key: ${key}`);

      // The key format is expected to be "users/{userId}/{filename}"
      const parts = key.split('/');
      if (parts.length >= 2 && parts[0] === 'users') {
        const userId = parts[1];
        console.log(`Extracted userId: ${userId}`);
        
        const client = await connectToDatabase();
        // Assuming default DB in connection string. Modify if DB is explicitly named.
        const db = client.db(); 
        
        const result = await db.collection('users').updateOne(
          { _id: new ObjectId(userId) },
          { $set: { profilePic: key, updatedAt: new Date() } }
        );
        
        console.log(`Updated user ${userId} with new profilePic. Matched: ${result.matchedCount}, Modified: ${result.modifiedCount}`);
      } else {
        console.log(`Key "${key}" does not match the expected pattern (users/{userId}/...). Skipping DB update.`);
      }
    }
    
    return { statusCode: 200, body: 'Successfully processed S3 events.' };
  } catch (error) {
    console.error("Error updating profile picture in DB:", error);
    throw error;
  }
};
