export interface DetectionCountByClass {
    class_name: string;
    count: number;
    [key: string]: string | number;
}

export interface DetectionCountOverTime {
    detection_date: string;
    count: number;
    [key: string]: string | number;
}

export interface AvgConfidenceByClass {
    class_name: string;
    avg_confidence: number;
    [key: string]: string | number;
}

export interface DetectionByField {
    field_name: string;
    count: number;
    [key: string]: string | number;
}

export interface WeedDetectionData {
    countsByClass: DetectionCountByClass[];
    countsOverTime: DetectionCountOverTime[];
    avgConfidenceByClass: AvgConfidenceByClass[];
    countsByField: DetectionByField[];
    recentDetections: RecentDetection[];
}

export interface RecentDetection {
    id: number;
    detection_time: string;
    class_name: string;
    confidence: number;
    field_name: string;
}

const LAMBDA_API_URL =
    "https://gbflbolo20.execute-api.ap-southeast-2.amazonaws.com/main/detection_read";

export interface FieldDetection {
    id: number;
    detection_time: string;
    class_name: string;
    confidence: number;
}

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
            recentDetections: [],
        };
    }
}

export async function loadFieldDetections(
    fieldName: string
): Promise<FieldDetection[]> {
    try {
        const response = await fetch(
            `${LAMBDA_API_URL}?field=${encodeURIComponent(fieldName)}`
        );

        if (!response.ok) {
            console.error(
                "Error fetching field detections:",
                response.statusText
            );
            throw new Error("Failed to fetch field detections");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            console.warn(
                "Received non-array data for field detections. Backend may not be deployed.",
                data
            );
            return [];
        }

        return data;
    } catch (error) {
        console.error("Failed to load field detections:", error);
        return [];
    }
}
