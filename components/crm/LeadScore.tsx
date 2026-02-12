'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Sparkles, Loader2 } from 'lucide-react';
import { Lead } from '@/types';
import { scoreLead } from '@/actions/ai-score';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface LeadScoreProps {
    lead: Lead;
}

export function LeadScore({ lead: initialLead }: LeadScoreProps) {
    const [score, setScore] = useState<number | undefined>(initialLead.aiScore);
    const [reasoning, setReasoning] = useState<string | undefined>(initialLead.aiReasoning);
    const [suggestion, setSuggestion] = useState<string | undefined>(initialLead.aiSuggestion);
    const [loading, setLoading] = useState(false);

    const handleAnalyze = async () => {
        setLoading(true);
        try {
            const result = await scoreLead(initialLead);
            setScore(result.score);
            setReasoning(result.reasoning);
            setSuggestion(result.suggestion);
        } catch (error) {
            console.error('Analysis failed', error);
            // In a real app, use toast here
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="mb-6 border-orange-100 bg-orange-50/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-orange-600">
                    <span className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        AI Win Probability
                    </span>
                </CardTitle>
                {!score && (
                    <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-orange-600 border-orange-200 hover:bg-orange-100"
                        onClick={handleAnalyze}
                        disabled={loading}
                    >
                        {loading ? <Loader2 className="w-3 h-3 mr-2 animate-spin" /> : null}
                        Analyze Lead
                    </Button>
                )}
            </CardHeader>
            <CardContent>
                {score === undefined ? (
                    <div className="text-sm text-muted-foreground">
                        Click analyze to get AI predictions for this deal.
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-3xl font-bold text-orange-700">{score}%</span>
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                {score > 70 ? 'High Chance' : score > 40 ? 'Medium Chance' : 'Low Chance'}
                            </span>
                        </div>
                        <Progress value={score} className="h-2 bg-orange-200" indicatorClassName={score > 70 ? 'bg-green-500' : score > 40 ? 'bg-orange-500' : 'bg-red-500'} />

                        <div className="space-y-2 pt-2">
                            <div className="text-sm font-medium text-gray-900">AI Suggestion:</div>
                            <p className="text-sm text-gray-600 italic">"{suggestion}"</p>

                            <div className="text-xs text-muted-foreground border-l-2 border-orange-200 pl-2 mt-2">
                                {reasoning}
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex justify-center pt-2">
                                <Loader2 className="w-4 h-4 animate-spin text-orange-400" />
                            </div>
                        ) : (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="w-full text-xs text-muted-foreground hover:text-orange-600 h-6"
                                onClick={handleAnalyze}
                            >
                                Re-analyze
                            </Button>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
