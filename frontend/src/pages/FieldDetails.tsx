import { useEffect, useState, useMemo } from "react";
import {
    WeedDetectionData,
    loadWeedDetectionData,
    loadFieldDetections,
    FieldDetection,
} from "@/lib/data";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Loader2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts";

const ITEMS_PER_PAGE = 10;
const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

export default function FieldDetails() {
    // We need to load main data first to get the list of fields
    const [summaryData, setSummaryData] = useState<WeedDetectionData | null>(
        null
    );
    const [selectedField, setSelectedField] = useState<string>("");
    const [detections, setDetections] = useState<FieldDetection[]>([]);
    const [loadingSummary, setLoadingSummary] = useState(true);
    const [loadingDetections, setLoadingDetections] = useState(false);

    // Pagination & Search States
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [jumpPage, setJumpPage] = useState("");

    // Load initial data (fields list)
    useEffect(() => {
        async function loadFields() {
            setLoadingSummary(true);
            try {
                const data = await loadWeedDetectionData();
                setSummaryData(data);
                if (data.countsByField.length > 0) {
                    setSelectedField(data.countsByField[0].field_name);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoadingSummary(false);
            }
        }
        loadFields();
    }, []);

    // Load detections when field changes
    useEffect(() => {
        if (!selectedField) return;

        async function loadDetections() {
            setLoadingDetections(true);
            try {
                const data = await loadFieldDetections(selectedField);
                setDetections(data);
                setCurrentPage(1);
                setSearchQuery("");
            } catch (err) {
                console.error(err);
            } finally {
                setLoadingDetections(false);
            }
        }
        loadDetections();
    }, [selectedField]);

    // Derived Data for Charts
    const chartData = useMemo(() => {
        if (!detections.length) return { lineData: [], pieData: [] };

        // 1. Line Chart: Detections over time
        const dateMap = new Map<string, number>();
        detections.forEach((d) => {
            const date = new Date(d.detection_time).toLocaleDateString(
                "en-US",
                {
                    timeZone: "UTC",
                }
            );
            dateMap.set(date, (dateMap.get(date) || 0) + 1);
        });
        // Sort by date (ascending) so the line chart flows correctly
        const lineData = Array.from(dateMap.entries())
            .map(([date, count]) => ({ date, count }))
            .sort(
                (a, b) =>
                    new Date(a.date).getTime() - new Date(b.date).getTime()
            );

        // 2. Pie Chart: Detections by class
        const classMap = new Map<string, number>();
        detections.forEach((d) => {
            classMap.set(d.class_name, (classMap.get(d.class_name) || 0) + 1);
        });
        const pieData = Array.from(classMap.entries()).map(([name, value]) => ({
            name,
            value,
        }));

        return { lineData, pieData };
    }, [detections]);

    // Filter Logic
    const filteredItems = detections.filter((d) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            d.class_name.toLowerCase().includes(query) ||
            new Date(d.detection_time)
                .toLocaleString()
                .toLowerCase()
                .includes(query)
        );
    });

    // Pagination Logic
    const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedItems = filteredItems.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE
    );

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
            setJumpPage("");
        }
    };

    const handleJumpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const pageNum = parseInt(jumpPage);
        if (!isNaN(pageNum)) {
            handlePageChange(pageNum);
        }
    };

    if (loadingSummary) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    const fields = summaryData?.countsByField || [];

    return (
        <div className="space-y-6 p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">
                        Field Details
                    </h2>
                    <p className="text-muted-foreground mt-1">
                        View and analyze detailed detection text logs.
                    </p>
                </div>
                <div className="w-full md:w-[250px]">
                    <Select
                        value={selectedField}
                        onValueChange={setSelectedField}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select a field" />
                        </SelectTrigger>
                        <SelectContent>
                            {fields.map((f) => (
                                <SelectItem
                                    key={f.field_name}
                                    value={f.field_name}
                                >
                                    {f.field_name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Charts Section */}
            {!loadingDetections && detections.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Activity Trend</CardTitle>
                            <CardDescription>
                                Detections over time for {selectedField}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData.lineData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip />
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

                    <Card>
                        <CardHeader>
                            <CardTitle>Weed Composition</CardTitle>
                            <CardDescription>
                                Distribution of classes for {selectedField}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData.pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {chartData.pieData.map(
                                            (entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={
                                                        COLORS[
                                                            index %
                                                                COLORS.length
                                                        ]
                                                    }
                                                />
                                            )
                                        )}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>
            )}

            <Card className="min-h-[500px] flex flex-col">
                <CardHeader>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <CardTitle>
                                Detection Log: {selectedField}
                            </CardTitle>
                            <CardDescription>
                                Found {detections.length} total detections.
                            </CardDescription>
                        </div>
                        <div className="relative w-full md:w-[300px]">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by class or date..."
                                className="pl-8"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-1">
                    {loadingDetections ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : filteredItems.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            {detections.length === 0
                                ? "No detections found for this field."
                                : "No results match your search."}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date & Time</TableHead>
                                        <TableHead>Class</TableHead>
                                        <TableHead>Confidence</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paginatedItems.map((d) => (
                                        <TableRow key={d.id}>
                                            <TableCell>
                                                {new Date(
                                                    d.detection_time
                                                ).toLocaleString("en-US", {
                                                    timeZone: "UTC",
                                                })}
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {d.class_name}
                                            </TableCell>
                                            <TableCell>
                                                {(d.confidence * 100).toFixed(
                                                    1
                                                )}
                                                %
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>

                {/* Pagination Footer */}
                {!loadingDetections && filteredItems.length > 0 && (
                    <div className="p-4 border-t flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-muted-foreground">
                            Page {currentPage} of {totalPages} (
                            {filteredItems.length} items)
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    handlePageChange(currentPage - 1)
                                }
                                disabled={currentPage === 1}
                            >
                                <ChevronLeft className="h-4 w-4 mr-1" />
                                Previous
                            </Button>

                            <form
                                onSubmit={handleJumpSubmit}
                                className="flex items-center gap-2 mx-2"
                            >
                                <span className="text-sm px-1">Go to:</span>
                                <Input
                                    className="w-16 h-8"
                                    type="number"
                                    min={1}
                                    max={totalPages}
                                    value={jumpPage}
                                    onChange={(e) =>
                                        setJumpPage(e.target.value)
                                    }
                                />
                            </form>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    handlePageChange(currentPage + 1)
                                }
                                disabled={currentPage === totalPages}
                            >
                                Next
                                <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
}
