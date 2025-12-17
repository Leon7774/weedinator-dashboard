"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const dotenv = require("dotenv");

// Initialize Supabase
dotenv.config();
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_KEY");
}

const supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseKey);

const handler = async (event) => {
    // Enable CORS
    const headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "OPTIONS,GET",
    };

    try {
        console.log("Fetching weed detection data...");

        const [
            { data: countsByClass, error: errorClass },
            { data: countsOverTime, error: errorTime },
            { data: avgConfidenceByClass, error: errorConf },
            { data: countsByField, error: errorField },
        ] = await Promise.all([
            supabase.rpc("get_detection_counts_by_class"),
            supabase.rpc("get_detection_counts_over_time"),
            supabase.rpc("get_average_confidence_by_class"),
            supabase.rpc("get_detections_by_field"),
        ]);

        if (errorClass) throw errorClass;
        if (errorTime) throw errorTime;
        if (errorConf) throw errorConf;
        if (errorField) throw errorField;

        const responseData = {
            countsByClass: countsByClass || [],
            countsOverTime: countsOverTime || [],
            avgConfidenceByClass: avgConfidenceByClass || [],
            countsByField: countsByField || [],
        };

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify(responseData),
        };
    } catch (err) {
        console.error("Handler error:", err);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                error: err.message || "Internal Server Error",
            }),
        };
    }
};
exports.handler = handler;
//# sourceMappingURL=fetch.js.map
