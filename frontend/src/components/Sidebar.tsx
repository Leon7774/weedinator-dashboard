import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    PlusCircle,
    Map as MapIcon,
    ChevronLeft,
    ChevronRight,
    LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();

    return (
        <div
            className={cn(
                "min-h-screen bg-card border-r flex flex-col",
                collapsed ? "w-16" : "w-64"
            )}
        >
            <div
                className={`h-20 border-b flex items-center ${
                    collapsed ? "" : "pl-4"
                }`}
            >
                {!collapsed && (
                    <div
                        className={`flex items-center gap-1 overflow-hidden px-1`}
                    >
                        <div className="h-10 flex items-center">
                            <img
                                src="logo.svg"
                                alt="Brand Logo"
                                className="h-full object-cover object-center"
                            />
                        </div>
                        <div className="h-12 flex flex-col justify-center pt-2">
                            <img
                                src="text_dark.svg"
                                alt="Shanka"
                                className="block dark:hidden w-28"
                            />
                            <img
                                src="text_light.svg"
                                alt="Shanka"
                                className="hidden dark:block w-28"
                            />
                            <p className="text-[10px] text-muted-foreground -mt-1 hidden md:block pl-0.5 pt-0.5">
                                Admin Dashboard
                            </p>
                        </div>
                    </div>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCollapsed(!collapsed)}
                    className={`ml-auto w-12 items-center h-full justify-center flex rounded-none ${
                        collapsed ? "w-full" : ""
                    }`}
                >
                    {collapsed ? (
                        <ChevronRight className="h-4 w-4" />
                    ) : (
                        <ChevronLeft className="h-4 w-4" />
                    )}
                </Button>
            </div>

            <nav className="flex-1 flex flex-col p-2 gap-2">
                <Link to="/dashboard">
                    <Button
                        variant={
                            location.pathname === "/dashboard"
                                ? "secondary"
                                : "ghost"
                        }
                        className={cn(
                            "w-full flex",
                            collapsed
                                ? "px-2 justify-center items-center"
                                : "px-4 justify-start items-center"
                        )}
                    >
                        <LayoutDashboard className="h-5 w-5" />
                        {!collapsed && <span className="ml-2">Dashboard</span>}
                    </Button>
                </Link>

                <Link to="/field-details">
                    <Button
                        variant={
                            location.pathname === "/field-details"
                                ? "secondary"
                                : "ghost"
                        }
                        className={cn(
                            "w-full flex",
                            collapsed
                                ? "px-2 justify-center items-center"
                                : "px-4 justify-start items-center"
                        )}
                    >
                        <MapIcon className="h-5 w-5" />
                        {!collapsed && (
                            <span className="ml-2">Field Details</span>
                        )}
                    </Button>
                </Link>
            </nav>

            <Link to="/">
                <Button
                    variant="ghost"
                    className={cn(
                        "w-full flex text-destructive hover:text-destructive hover:bg-destructive/10 dark:text-destructive dark:hover:text-destructive dark:hover:bg-red-900/60 dark:hover:text-white rounded-none border-t",
                        collapsed
                            ? "px-2 justify-center items-center"
                            : "px-4 justify-start items-center"
                    )}
                >
                    <LogOut className="h-5 w-5" />
                    {!collapsed && <span className="ml-2 ">Logout</span>}
                </Button>
            </Link>

            <div className="p-4 border-t">
                {!collapsed && (
                    <div className="text-xs text-muted-foreground text-center space-y-1 animate-in fade-in duration-300">
                        <p className="font-medium">Made by Leon Destura</p>
                        <p className="text-[10px] opacity-70">
                            © 2025 Shanka Dashboard
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
