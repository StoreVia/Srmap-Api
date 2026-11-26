import { useMongo } from "@/lib/database/useMongo";
import { login } from "@/server/auth/login";
import { getTime, isSessionValid } from "@/shared/utils/functions";
import { encryptData, decryptData } from "@/server/utils/functions";
import { DateTime } from "luxon";

const MAX_CAPTCHA_SAMPLES = 10_000;

export async function handleUserSession({ username, password }: { username: string; password: string; }) {
    const initDb = await useMongo();
    const db = initDb.db("college_db").collection("users");

    const time = getTime();
    const user = await db.findOne({ username });

    // We no longer bypass hitting the portal if the session is valid,
    // because we want to guarantee we check if the portal is down during a manual login
    // so we can prompt the user for cached data on the login page itself.

    const result = await login(username, password);

    if (!result?.success) {
        if (user) {
            let canDecrypt = false;
            let sessionId = "";
            if (user.session_id) {
                try {
                    const dec = decryptData(user.session_id, password);
                    if (dec) {
                        canDecrypt = true;
                        sessionId = typeof dec === "string" ? dec : String(dec);
                    }
                } catch (err) {}
            }
            if (!canDecrypt && user.data) {
                try {
                    const dec = decryptData(user.data, password);
                    if (dec) {
                        canDecrypt = true;
                    }
                } catch (err) {}
            }
            if (canDecrypt) {
                return {
                    success: false,
                    message: "SRM server is unreachable. Please try again later.",
                    hasCachedData: true,
                    cachedSessionId: sessionId,
                    cachedSessionTime: user.session_time || "",
                };
            }
        }
        return { success: false, message: result?.message || "Invalid credentials" };
    }

    if (!result.captchaImage?.length || !result.captchaText) {
        throw new Error("Missing solved CAPTCHA data after successful login.");
    }

    const database = initDb.db("college_db");
    const sampleCollection = database
        .collection<{ image: Buffer; text: string; createdAt: Date }>("captcha_samples");
    const counterCollection = database.collection<{ _id: string; count: number }>("captcha_sample_counters");
    const counterId = "successful-logins";
    const existingCounter = await counterCollection.findOne({ _id: counterId });
    const existingSampleCount = existingCounter ? 0 : await sampleCollection.countDocuments();

    const counter = await counterCollection
        .findOneAndUpdate(
            { _id: counterId },
            [{
                $set: {
                    count: {
                        $min: [
                            MAX_CAPTCHA_SAMPLES,
                            { $add: [{ $ifNull: ["$count", existingSampleCount] }, 1] },
                        ],
                    },
                },
            }],
            { upsert: true, returnDocument: "before", includeResultMetadata: false }
        );

    const sampleCountBeforeReservation = counter?.count ?? existingSampleCount;
    if (sampleCountBeforeReservation < MAX_CAPTCHA_SAMPLES) {
        await sampleCollection.insertOne({
            image: result.captchaImage,
            text: result.captchaText,
            createdAt: DateTime.now().toJSDate(),
        });
    }

    await db.updateOne(
        { username },
        {
            $set: {
                session_id: encryptData(result.sessionId, password),
                session_time: time,
            },
            $setOnInsert: {
                createdAt: DateTime.now().toJSDate(),
            },
        },
        { upsert: true }
    );

    return { success: true, sessionId: result.sessionId, sessionTime: time };
}