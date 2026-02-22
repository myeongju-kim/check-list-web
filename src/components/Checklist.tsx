"use client";

import { useState, type FormEvent } from "react";
import { useDayItems } from "@/lib/firebase/hooks";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function Checklist({ dateString }: { dateString: string }) {
    const { items, loading, addItem, toggleItem, updateItemText, deleteItem } = useDayItems(dateString);
    const [inputValue, setInputValue] = useState("");

    const handleAdd = async (e: FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim()) return;
        await addItem(inputValue.trim());
        setInputValue("");
    };

    const todoItems = items.filter(item => !item.done);
    const doneItems = items.filter(item => item.done);

    return (
        <div className="space-y-6">
            {/* Add New Item */}
            <form onSubmit={handleAdd} className="flex gap-2">
                <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Add a new task..."
                    className="h-12 text-md shadow-sm rounded-xl bg-background"
                />
                <Button type="submit" size="icon" className="h-12 w-12 rounded-xl shrink-0">
                    <Plus className="w-5 h-5" />
                </Button>
            </form>

            {/* Loading State */}
            {loading && (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="flex items-center space-x-4">
                            <div className="h-6 w-6 rounded border border-muted bg-muted animate-pulse" />
                            <div className="h-4 w-48 bg-muted animate-pulse rounded" />
                        </div>
                    ))}
                </div>
            )}

            {/* Todo List */}
            {!loading && (
                <div className="space-y-1">
                    <AnimatePresence>
                        {todoItems.map(item => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="group flex flex-row items-center gap-3 p-3 rounded-xl hover:bg-muted/40 transition-colors"
                            >
                                <Checkbox
                                    checked={item.done}
                                    onCheckedChange={() => toggleItem(item.id, item.done)}
                                    className="w-6 h-6 rounded-md data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground transition-all"
                                />
                                <input
                                    type="text"
                                    value={item.text}
                                    onChange={(e) => updateItemText(item.id, e.target.value)}
                                    className="flex-1 bg-transparent border-none outline-none focus:ring-0 text-base"
                                />
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => deleteItem(item.id)}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 text-muted-foreground hover:text-destructive"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {todoItems.length === 0 && !loading && doneItems.length === 0 && (
                        <div className="py-12 text-center text-muted-foreground">
                            <p>Looks like a fresh start!</p>
                            <p className="text-sm mt-1 mb-4">Add your first task above.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Done List */}
            {doneItems.length > 0 && !loading && (
                <div className="pt-6 mt-6 border-t border-border">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-muted-foreground">Completed ({doneItems.length})</h3>
                    </div>
                    <div className="space-y-1">
                        <AnimatePresence>
                            {doneItems.map(item => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="group flex flex-row items-center gap-3 p-3 rounded-xl opacity-60 hover:opacity-100 hover:bg-muted/40 transition-all"
                                >
                                    <Checkbox
                                        checked={item.done}
                                        onCheckedChange={() => toggleItem(item.id, item.done)}
                                        className="w-6 h-6 rounded-md"
                                    />
                                    <input
                                        type="text"
                                        value={item.text}
                                        onChange={(e) => updateItemText(item.id, e.target.value)}
                                        className="flex-1 bg-transparent border-none outline-none focus:ring-0 text-base line-through text-muted-foreground"
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => deleteItem(item.id)}
                                        className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 text-muted-foreground hover:text-destructive"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            )}
        </div>
    );
}
