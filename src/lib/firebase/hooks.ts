import { useState, useEffect } from "react";
import {
    collection,
    doc,
    onSnapshot,
    query,
    orderBy,
    where,
    setDoc,
    updateDoc,
    deleteDoc,
    getDoc,
    getDocs,
    writeBatch,
    arrayUnion,
    serverTimestamp
} from "firebase/firestore";
import { db } from "./client";
import { useAuth } from "../auth/AuthContext";

export type ChecklistItem = {
    id: string;
    text: string;
    done: boolean;
    order: number;
    createdAt: any;
    updatedAt: any;
};

export type GoalPeriod = 'YEAR' | 'H1' | 'H2';

export type YearlyGoalItem = ChecklistItem & {
    period: GoalPeriod;
};

export function useDayItems(dateString: string) {
    const { user } = useAuth();
    const [items, setItems] = useState<ChecklistItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || !dateString) {
            setItems([]);
            setLoading(false);
            return;
        }

        const itemsRef = collection(db, "users", user.uid, "days", dateString, "items");
        const q = query(itemsRef, orderBy("order", "asc"));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const newItems = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as ChecklistItem));
            setItems(newItems);
            setLoading(false);
        }, (error) => {
            console.error(error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, dateString]);

    const addItem = async (text: string) => {
        if (!user) return;

        // Simple optimstic order
        const maxOrder = items.length > 0 ? Math.max(...items.map(i => i.order)) : 0;

        const dayRef = doc(db, "users", user.uid, "days", dateString);
        await setDoc(dayRef, {
            date: dateString,
            updatedAt: serverTimestamp()
        }, { merge: true });

        const newDocRef = doc(collection(dayRef, "items"));
        await setDoc(newDocRef, {
            text,
            done: false,
            order: maxOrder + 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
    };

    const toggleItem = async (itemId: string, currentDone: boolean) => {
        if (!user) return;
        const itemRef = doc(db, "users", user.uid, "days", dateString, "items", itemId);
        await updateDoc(itemRef, {
            done: !currentDone,
            updatedAt: serverTimestamp(),
            doneAt: !currentDone ? serverTimestamp() : null
        });
    };

    const updateItemText = async (itemId: string, newText: string) => {
        if (!user) return;
        const itemRef = doc(db, "users", user.uid, "days", dateString, "items", itemId);
        await updateDoc(itemRef, {
            text: newText,
            updatedAt: serverTimestamp()
        });
    };

    const deleteItem = async (itemId: string) => {
        if (!user) return;
        const itemRef = doc(db, "users", user.uid, "days", dateString, "items", itemId);
        await deleteDoc(itemRef);
    };

    return { items, loading, addItem, toggleItem, updateItemText, deleteItem };
}

export function useYearlyGoals(year: string) {
    const { user } = useAuth();
    const [goals, setGoals] = useState<YearlyGoalItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || !year) {
            setGoals([]);
            setLoading(false);
            return;
        }

        const itemsRef = collection(db, "users", user.uid, "yearly_goals", year, "items");
        const q = query(itemsRef, orderBy("order", "asc"));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const newItems = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as YearlyGoalItem));
            setGoals(newItems);
            setLoading(false);
        }, (error) => {
            console.error(error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, year]);

    const addGoal = async (text: string, period: GoalPeriod) => {
        if (!user) return;

        const periodGoals = goals.filter(g => g.period === period);
        const maxOrder = periodGoals.length > 0 ? Math.max(...periodGoals.map(i => i.order)) : 0;

        const yearRef = doc(db, "users", user.uid, "yearly_goals", year);
        await setDoc(yearRef, {
            year,
            updatedAt: serverTimestamp()
        }, { merge: true });

        const newDocRef = doc(collection(yearRef, "items"));
        await setDoc(newDocRef, {
            text,
            done: false,
            period,
            order: maxOrder + 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
    };

    const toggleGoal = async (goalId: string, currentDone: boolean) => {
        if (!user) return;
        const itemRef = doc(db, "users", user.uid, "yearly_goals", year, "items", goalId);
        await updateDoc(itemRef, {
            done: !currentDone,
            updatedAt: serverTimestamp(),
            doneAt: !currentDone ? serverTimestamp() : null
        });
    };

    const updateGoalText = async (goalId: string, newText: string) => {
        if (!user) return;
        const itemRef = doc(db, "users", user.uid, "yearly_goals", year, "items", goalId);
        await updateDoc(itemRef, {
            text: newText,
            updatedAt: serverTimestamp()
        });
    };

    const deleteGoal = async (goalId: string) => {
        if (!user) return;
        const itemRef = doc(db, "users", user.uid, "yearly_goals", year, "items", goalId);
        await deleteDoc(itemRef);
    };

    return { goals, loading, addGoal, toggleGoal, updateGoalText, deleteGoal };
}

export type GoalsSettings = {
    showGoals: boolean;
    goalsPassword?: string;
};

export function useGoalsSettings() {
    const { user } = useAuth();
    const [settings, setSettings] = useState<GoalsSettings>({ showGoals: false });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        const configRef = doc(db, "users", user.uid, "settings", "config");
        const unsubscribe = onSnapshot(configRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                setSettings({
                    showGoals: !!data.showGoals,
                    goalsPassword: data.goalsPassword,
                });
            } else {
                setSettings({ showGoals: false });
            }
            setLoading(false);
        }, (error) => {
            console.error("Error fetching rules:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const updateVisibility = async (show: boolean) => {
        if (!user) return;
        const configRef = doc(db, "users", user.uid, "settings", "config");
        await setDoc(configRef, {
            showGoals: show,
            updatedAt: serverTimestamp()
        }, { merge: true });
    };

    const verifyPassword = (password: string): boolean => {
        if (!settings.goalsPassword) return true; // If no password set, always true
        return password === settings.goalsPassword;
    };

    return { settings, loading, updateVisibility, verifyPassword };
}

export type RecurringTask = {
    id: string;
    text: string;
    daysOfWeek: number[]; // 0 = Sunday ... 6 = Saturday
    createdAt: any;
    updatedAt: any;
};

export function useRecurringTasks() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState<RecurringTask[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setTasks([]);
            setLoading(false);
            return;
        }

        const tasksRef = collection(db, "users", user.uid, "recurring_tasks");
        const q = query(tasksRef, orderBy("createdAt", "asc"));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const newTasks = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as RecurringTask));
            setTasks(newTasks);
            setLoading(false);
        }, (error) => {
            console.error(error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const addTask = async (text: string, daysOfWeek: number[]) => {
        if (!user || daysOfWeek.length === 0) return;
        const newDocRef = doc(collection(db, "users", user.uid, "recurring_tasks"));
        await setDoc(newDocRef, {
            text,
            daysOfWeek,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
    };

    const updateTaskDays = async (taskId: string, daysOfWeek: number[]) => {
        if (!user) return;
        const taskRef = doc(db, "users", user.uid, "recurring_tasks", taskId);
        await updateDoc(taskRef, {
            daysOfWeek,
            updatedAt: serverTimestamp()
        });
    };

    const updateTaskText = async (taskId: string, newText: string) => {
        if (!user) return;
        const taskRef = doc(db, "users", user.uid, "recurring_tasks", taskId);
        await updateDoc(taskRef, {
            text: newText,
            updatedAt: serverTimestamp()
        });
    };

    const deleteTask = async (taskId: string) => {
        if (!user) return;
        const taskRef = doc(db, "users", user.uid, "recurring_tasks", taskId);
        await deleteDoc(taskRef);
    };

    return { tasks, loading, addTask, updateTaskDays, updateTaskText, deleteTask };
}

// Copies recurring tasks matching the date's weekday into that day's items.
// Each recurring task is seeded at most once per day (tracked on the day doc),
// so deleting a seeded item won't make it reappear.
export function useRecurringSeeder(dateString: string) {
    const { user } = useAuth();

    useEffect(() => {
        if (!user || !dateString) return;

        const seed = async () => {
            const dayOfWeek = new Date(dateString + "T00:00:00").getDay();
            const tasksRef = collection(db, "users", user.uid, "recurring_tasks");
            const q = query(tasksRef, where("daysOfWeek", "array-contains", dayOfWeek));
            const tasksSnap = await getDocs(q);
            if (tasksSnap.empty) return;

            const dayRef = doc(db, "users", user.uid, "days", dateString);
            const daySnap = await getDoc(dayRef);
            const seededIds: string[] = daySnap.exists() ? (daySnap.data().seededRecurringIds ?? []) : [];
            const toSeed = tasksSnap.docs.filter(d => !seededIds.includes(d.id));
            if (toSeed.length === 0) return;

            const itemsSnap = await getDocs(collection(dayRef, "items"));
            let maxOrder = 0;
            itemsSnap.forEach(d => { maxOrder = Math.max(maxOrder, d.data().order ?? 0); });

            const batch = writeBatch(db);
            batch.set(dayRef, {
                date: dateString,
                updatedAt: serverTimestamp(),
                seededRecurringIds: arrayUnion(...toSeed.map(d => d.id))
            }, { merge: true });

            toSeed.forEach((taskDoc, i) => {
                const itemRef = doc(collection(dayRef, "items"));
                batch.set(itemRef, {
                    text: taskDoc.data().text,
                    done: false,
                    order: maxOrder + i + 1,
                    recurringId: taskDoc.id,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
            });

            await batch.commit();
        };

        seed().catch(console.error);
    }, [user, dateString]);
}
