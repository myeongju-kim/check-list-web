import { useState, useEffect } from "react";
import {
    collection,
    doc,
    onSnapshot,
    query,
    orderBy,
    setDoc,
    updateDoc,
    deleteDoc,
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
