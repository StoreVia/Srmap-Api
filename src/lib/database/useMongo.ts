import { connectToMongoClient, connectToSecondaryMongoClient } from "@/lib/database/mongodb";

export const useMongo = connectToMongoClient;
export const useSecondaryMongo = connectToSecondaryMongoClient;
