import { useEffect, useState } from "react";
import {
    Loader2,
    PieChart as PieChartIcon,
    BarChart as BarChartIcon,
    Calendar,
    Activity,
} from "lucide-react";
import { WeedDetectionData, loadWeedDetectionData } from "@/lib/data";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
} from "recharts";

const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#8884d8",
    "#82ca9d",
];

export function WeedVisualizations() {
    const [data, setData] = useState<WeedDetectionData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                const data = await loadWeedDetectionData();
                setData(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!data) return null;

    const {
        countsByClass,
        countsOverTime,
        avgConfidenceByClass,
        countsByField,
    } = data;

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">
                Weed Detection Analytics
            </h2>

            {/* Row 1: Summary Cards / KPIs - Derived from data */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Detections
                        </CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {countsByClass
                                .reduce((acc, curr) => acc + curr.count, 0)
                                .toLocaleString()}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Classes Detected
                        </CardTitle>
                        <PieChartIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {countsByClass.length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Fields Monitored
                        </CardTitle>
                        <BarChartIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {countsByField.length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Days with Data
                        </CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {countsOverTime.length}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Row 2: Charts */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Class Distribution Pie Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Detection Distribution by Class</CardTitle>
                        <CardDescription>
                            Breakdown of detected weeds vs crops
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={countsByClass}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) =>
                                        `${name} ${(percent * 100).toFixed(0)}%`
                                    }
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="count"
                                    nameKey="class_name"
                                >
                                    {countsByClass.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Detections Over Time Line Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Detections Over Time</CardTitle>
                        <CardDescription>
                            Daily trend of detection activity
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={countsOverTime}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="detection_date"
                                    tickFormatter={(val) =>
                                        new Date(val).toLocaleDateString()
                                    }
                                />
                                <YAxis />
                                <Tooltip
                                    labelFormatter={(label) =>
                                        new Date(label).toLocaleDateString()
                                    }
                                />
                                <Line
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#8884d8"
                                    strokeWidth={2}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Average Confidence Bar Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Average Confidence by Class</CardTitle>
                        <CardDescription>
                            Model certainty per class
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={avgConfidenceByClass}
                                layout="vertical"
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    horizontal={false}
                                />
                                <XAxis
                                    type="number"
                                    domain={[0, 1]}
                                    tickFormatter={(val) =>
                                        `${(val * 100).toFixed(0)}%`
                                    }
                                />
                                <YAxis
                                    dataKey="class_name"
                                    type="category"
                                    width={100}
                                />
                                <Tooltip
                                    formatter={(val: number) =>
                                        `${(val * 100).toFixed(1)}%`
                                    }
                                />
                                <Bar
                                    dataKey="avg_confidence"
                                    fill="#82ca9d"
                                    radius={[0, 4, 4, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Detections by Field Bar Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Detections by Field</CardTitle>
                        <CardDescription>
                            Where are detections happening?
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={countsByField}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="field_name" />
                                <YAxis />
                                <Tooltip />
                                <Bar
                                    dataKey="count"
                                    fill="#FF8042"
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
