import { DateTime } from "luxon";
import { useMongo } from "@/lib/database/useMongo";
import { getCohort, syncDashboardInternals } from "@/server/srmapi/exams/internalsStatistics";
import { after, NextResponse, NextRequest } from "next/server";
import { fetchFromWebsite } from "@/server/srmapi/fetchData";
import { collectTimetable } from "@/server/vacant/collectTimetable";
import { getTime, isSessionValid } from "@/shared/utils/functions";
import { UNAUTHORIZED, INVALID_CREDENTIALS } from "@/shared/utils/messages";
import { encryptData, decryptData, errorResponse, requireAuthResponse } from "@/server/utils/functions";

export async function POST(req: NextRequest) {
    const body = await req.json();
    const { sessionId } = body;

    const auth = await requireAuthResponse(req);
    if (auth instanceof NextResponse) return auth;

    try {
        const initDb = await useMongo();
        const db = initDb.db("college_db").collection<any>("users");

        const time = getTime();
        const user = await db.findOne({ username: auth.payload.username });

        if (!user) {
            return errorResponse(UNAUTHORIZED, { action: "logout" });
        }

        const validSession = isSessionValid(user.session_time);

        if (validSession && sessionId) {
            let result = null;
            try {
                result = await fetchFromWebsite(sessionId);
            } catch (fetchErr: any) {
                if (fetchErr?.message?.includes("SRM server is unreachable")) {
                    if (user.data) {
                        try {
                            const data = decryptData(user.data, auth.payload.password);
                            return NextResponse.json({ success: true, message: "Success!", data, student: { id: user.username }, source: "Database", cached: true });
                        } catch {}
                    }
                    return errorResponse("SRM server is unreachable. Please try again later.", {}, 503);
                }
                throw fetchErr;
            }
            if (!result) {
                if (user.data) {
                    try {
                        const data = decryptData(user.data, auth.payload.password);
                        return NextResponse.json({ success: true, message: "Success!", data, student: { id: user.username }, source: "Database", cached: true });
                    } catch {}
                }
                return errorResponse(INVALID_CREDENTIALS, { action: "logout" });
            }

            const encryptedData = encryptData(result, auth.payload.password);

            await db.updateOne(
                { username: auth.payload.username },
                {
                    $set: {
                        data: encryptedData,
                        session_time: time,
                        ...getCohort(result.profile)
                    }
                }
            );

            after(async () => {
                try {
                    await syncDashboardInternals(auth.payload.username, sessionId, result);
                } catch (error) {
                    console.error("Could not sync internal marks", error);
                }
            });

            const today = DateTime.now().setZone("Asia/Kolkata").toFormat("dd-MM-yyyy");

            const hasTodayEntry = user.attendanceHistory?.some((h: any) => h.date === today);

            if (!hasTodayEntry && result.attendance) {
                const encryptedAttendance = encryptData(result.attendance, auth.payload.password);
                await db.updateOne(
                    { username: auth.payload.username },
                    {
                        $push: {
                            attendanceHistory: {
                                $each: [
                                    {
                                        date: today,
                                        data: encryptedAttendance
                                    }
                                ],
                                $slice: -10
                            }
                        } as any
                    }
                );
            }

            collectTimetable(result).catch((error) => console.error("Could not collect a timetable", error));

            return NextResponse.json({ success: true, message: "Success!", data: result, source: "Srmap Portal" });
        } else if ((!validSession && user.data) || (validSession && !sessionId)) {
            try {
                const data = decryptData(user.data, auth.payload.password);
                return NextResponse.json({ success: true, message: "Success!", data, student: { id: user.username }, source: "Database" });
            } catch {
                return errorResponse("Invalid session data!", { action: "logout" });
            }
        } else if (validSession && !user.data && !sessionId) {
            return errorResponse("Essential Data Missing!", { action: "logout" });
        }

        return errorResponse(undefined, { action: "logout" });
    } catch (err: any) {
        console.log("Error From /api/srmapi/fetch:- ", err);
        if (err?.message?.includes("SRM server is unreachable")) {
            return errorResponse(err.message, {}, 503);
        }
        return errorResponse(undefined, {}, 500);
    }
}