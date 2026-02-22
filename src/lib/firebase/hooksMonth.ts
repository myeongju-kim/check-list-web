"use client";

import { useState, useEffect } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "./client";
import { useAuth } from "../auth/AuthContext";
import { startOfMonth, endOfMonth, format } from "date-fns";

export type DayStats = {
    date: string;
    totalCount: number;
    doneCount: number;
};

export function useMonthStats(currentDate: Date) {
    const { user } = useAuth();
    const [stats, setStats] = useState<Record<string, DayStats>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setStats({});
            setLoading(false);
            return;
        }

        const fetchStats = async () => {
            setLoading(true);
            try {
                // Determine the range of dates for the current month view
                const startDateStr = format(startOfMonth(currentDate), "yyyy-MM-dd");
                const endDateStr = format(endOfMonth(currentDate), "yyyy-MM-dd");

                // Instead of fetching items, we fetch the day documents which we will update with stats later,
                // or we could fetch all items for the month and calculate stats.
                // Since our current model only guarantees "date" property in day doc, let's fetch days.
                const daysRef = collection(db, "users", user.uid, "days");
                const q = query(
                    daysRef,
                    where("date", ">=", startDateStr),
                    where("date", "<=", endDateStr)
                );

                const snapshot = await getDocs(q);

                // For MVP, we'll actually fetch the items for these days to calculate accurate stats
                // as we don't have a Cloud Function updating the day doc automatically yet.
                const newStats: Record<string, DayStats> = {};

                for (const dayDoc of snapshot.docs) {
                    const dateStr = dayDoc.data().date;
                    const itemsRef = collection(db, "users", user.uid, "days", dateStr, "items");
                    const itemsSnapshot = await getDocs(itemsRef);

                    const totalCount = itemsSnapshot.size;
                    const doneCount = itemsSnapshot.docs.filter(d => d.data().done).length;

                    if (totalCount > 0) {
                        newStats[dateStr] = {
                            date: dateStr,
                            totalCount,
                            doneCount
                        };
                    }
                }

                setStats(newStats);
            } catch (error) {
                console.error("Error fetching month stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [user, currentDate]);

    return { stats, loading };
}
