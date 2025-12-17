import { WeedVisualizations } from "@/components/Visualizations";

export default function Dashboard() {
    return (
        <div className="bg-background p-8 space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-foreground">
                        Weedinator Overview
                    </h1>
                    <p className="text-muted-foreground">
                        Weed Detection & Analytics
                    </p>
                </div>
            </div>

            <WeedVisualizations />
        </div>
    );
}
