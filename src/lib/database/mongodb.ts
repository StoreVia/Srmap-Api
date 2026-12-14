import { MongoClient } from 'mongodb';

const mainUri = process.env.MONGO_URI!;
const secondaryUri = process.env.SECONDARY_MONGO_URI;

declare global {
    var _mongoClient: MongoClient | undefined;
    var _secondaryMongoClient: MongoClient | undefined;
}

export async function connectToMongoClient(): Promise<MongoClient> {
    if (!global._mongoClient) {
        global._mongoClient = new MongoClient(mainUri);
        await global._mongoClient.connect();
    }
    return global._mongoClient;
}

export async function connectToSecondaryMongoClient(): Promise<MongoClient> {
    if (!global._secondaryMongoClient) {
        if (!secondaryUri) {
            throw new Error("Secondary MongoDB is not configured. Set SECONDARY_MONGO_URI.");
        }
        global._secondaryMongoClient = new MongoClient(secondaryUri);
        await global._secondaryMongoClient.connect();
    }
    return global._secondaryMongoClient;
}
