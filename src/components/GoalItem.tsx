"use client";

import { useState, useEffect } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2, Target, Award, Star } from "lucide-react";
import { motion } from "framer-motion";

interface GoalItemProps {
    item: {
        id: string;
        text: string;
        done: boolean;
        period: 'YEAR' | 'H1' | 'H2';
    };
    onToggle: (id: string, done: boolean) => void;
    onUpdateText: (id: string, text: string) => void;
    onDelete: (id: string) => void;
}

export function GoalItem({ item, onToggle, onUpdateText, onDelete }: GoalItemProps) {
    const [localText, setLocalText] = useState(item.text);

    useEffect(() => {
        setLocalText(item.text);
    }, [item.text]);

    const handleBlur = () => {
        if (localText !== item.text) {
            onUpdateText(item.id, localText);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            (e.target as HTMLInputElement).blur();
        }
    };

    // Determine icon based on period
    const getIcon = () => {
        if (item.done) return <Award className="w-5 h-5 text-yellow-500" />;
        switch (item.period) {
            case 'YEAR': return <Star className="w-5 h-5 text-primary drop-shadow-sm" />;
            case 'H1':
            case 'H2': return <Target className="w-5 h-5 text-muted-foreground" />;
            default: return <Target className="w-5 h-5 text-muted-foreground" />;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`group flex flex-row items-center gap-4 p-4 rounded-2xl border transition-all duration-300 
                ${item.done ? "opacity-60 bg-muted/20 border-border" : "bg-card shadow-sm hover:shadow-md border-primary/20 hover:border-primary/40"}`}
        >
            <div className={`shrink-0 flex items-center justify-center w-10 h-10 rounded-full transition-colors ${item.done ? "bg-muted" : "bg-primary/10"}`}>
                {getIcon()}
            </div>

            <Checkbox
                checked={item.done}
                onCheckedChange={() => onToggle(item.id, item.done)}
                className={`w-6 h-6 rounded-md border-2 transition-all 
                    ${!item.done ? "border-primary data-[state=checked]:bg-primary" : "border-muted"}`}
            />

            <input
                type="text"
                value={localText}
                onChange={(e) => setLocalText(e.target.value)}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                className={`flex-1 bg-transparent border-none outline-none focus:ring-0 text-lg font-bold tracking-tight 
                    ${item.done ? "line-through text-muted-foreground font-medium" : "text-foreground"}`}
            />

            <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(item.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl shrink-0"
            >
                <Trash2 className="w-5 h-5" />
            </Button>
        </motion.div>
    );
}
