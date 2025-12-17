export interface DetectionCountByClass {
    class_name: string;
    count: number;
}

export interface DetectionCountOverTime {
    detection_date: string;
    count: number;
}

export interface AvgConfidenceByClass {
    class_name: string;
    avg_confidence: number;
}

export interface DetectionByField {
    field_name: string;
    count: number;
}

export interface WeedDetectionData {
    countsByClass: DetectionCountByClass[];
    countsOverTime: DetectionCountOverTime[];
    avgConfidenceByClass: AvgConfidenceByClass[];
    countsByField: DetectionByField[];
}

export interface DetectionCountByClass {
    class_name: string;
    count: number;
}

export interface DetectionCountOverTime {
    detection_date: string;
    count: number;
}

export interface AvgConfidenceByClass {
    class_name: string;
    avg_confidence: number;
}

export interface DetectionByField {
    field_name: string;
    count: number;
}

export interface WeedDetectionData {
    countsByClass: DetectionCountByClass[];
    countsOverTime: DetectionCountOverTime[];
    avgConfidenceByClass: AvgConfidenceByClass[];
    countsByField: DetectionByField[];
}

const LAMBDA_API_URL =
    "https://gbflbolo20.execute-api.ap-southeast-2.amazonaws.com/main/detection_read";

import { supabase } from "@/lib/supabase";

export async function loadWeedDetectionData(): Promise<WeedDetectionData> {
    try {
        const response = await fetch(LAMBDA_API_URL);

        if (!response.ok) {
            console.error(
                "Error fetching data from Lambda:",
                response.statusText
            );
            throw new Error("Failed to fetch data");
        }

        const data = await response.json();
        return data; // already formatted as WeedDetectionData by backend
    } catch (error) {
        console.error("Failed to load weed detection data:", error);
        return {
            countsByClass: [],
            countsOverTime: [],
            avgConfidenceByClass: [],
            countsByField: [],
        };
    }
}
