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
        "Content-Type": "application/json",
    };

    console.log("Received event:", JSON.stringify(event, null, 2));

    try {
        const fieldName =
            event.queryStringParameters && event.queryStringParameters.field;

        console.log("Query parameters:", event.queryStringParameters);
        console.log("Parsed field name:", fieldName);

        if (fieldName) {
            console.log(`Fetching detections for field: ${fieldName}`);
            const { data, error } = await supabase.rpc("get_field_detections", {
                field_name_input: fieldName,
            });

            if (error) {
                console.error(
                    "Supabase RPC error (get_field_detections):",
                    error
                );
                throw error;
            }

            console.log(
                `Found ${
                    data ? data.length : 0
                } detections for field ${fieldName}`
            );

            return {
                statusCode: 200,
                headers,
                body: JSON.stringify(data || []),
            };
        }

        console.log("Fetching dashboard summary data...");
        const [
            { data: countsByClass, error: errorClass },
            { data: countsOverTime, error: errorTime },
            { data: avgConfidenceByClass, error: errorConf },
            { data: countsByField, error: errorField },
            { data: recentDetections, error: errorRecent },
        ] = await Promise.all([
            supabase.rpc("get_detection_counts_by_class"),
            supabase.rpc("get_detection_counts_over_time"),
            supabase.rpc("get_average_confidence_by_class"),
            supabase.rpc("get_detections_by_field"),
            supabase.rpc("get_recent_detections", { limit_count: 5 }),
        ]);

        if (errorClass) {
            console.error("Error fetching countsByClass:", errorClass);
            throw errorClass;
        }
        if (errorTime) {
            console.error("Error fetching countsOverTime:", errorTime);
            throw errorTime;
        }
        if (errorConf) {
            console.error("Error fetching avgConfidenceByClass:", errorConf);
            throw errorConf;
        }
        if (errorField) {
            console.error("Error fetching countsByField:", errorField);
            throw errorField;
        }
        if (errorRecent) {
            console.error("Error fetching recentDetections:", errorRecent);
            throw errorRecent;
        }

        const responseData = {
            countsByClass: countsByClass || [],
            countsOverTime: countsOverTime || [],
            avgConfidenceByClass: avgConfidenceByClass || [],
            countsByField: countsByField || [],
            recentDetections: recentDetections || [],
        };

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify(responseData),
        };
    } catch (err) {
        console.error("Handler error details:", err);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                error: err.message || "Internal Server Error",
                details: JSON.stringify(err),
            }),
        };
    }
};
exports.handler = handler;
//# sourceMappingURL=fetch.js.map
