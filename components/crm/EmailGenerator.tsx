'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Sparkles, Loader2, Copy, Check } from 'lucide-react';
import { Lead } from '@/types';
import { generateEmail } from '@/actions/ai-email';

interface EmailGeneratorProps {
    lead: Lead;
}

export function EmailGenerator({ lead }: EmailGeneratorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [tone, setTone] = useState<'professional' | 'friendly' | 'urgent'>('professional');
    const [generatedEmail, setGeneratedEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const email = await generateEmail(lead, tone);
            setGeneratedEmail(email);
        } catch (error) {
            console.error('Failed to generate email', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(generatedEmail);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="secondary" className="w-full justify-start">
                    <Mail className="w-4 h-4 mr-2" />
                    Draft Email with AI
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-orange-500" />
                        AI Email Assistant
                    </DialogTitle>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="flex items-center gap-4">
                        <div className="w-[200px]">
                            <Select
                                value={tone}
                                onChange={(e) => setTone(e.target.value as any)}
                                options={[
                                    { value: 'professional', label: 'Professional' },
                                    { value: 'friendly', label: 'Friendly' },
                                    { value: 'urgent', label: 'Urgent' }
                                ]}
                            />
                        </div>
                        <Button onClick={handleGenerate} disabled={loading} className="ml-auto">
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    Generate Draft
                                </>
                            )}
                        </Button>
                    </div>

                    <div className="relative">
                        <Textarea
                            value={generatedEmail}
                            onChange={(e) => setGeneratedEmail(e.target.value)}
                            placeholder="Your AI-generated email will appear here..."
                            className="min-h-[300px] font-mono text-sm leading-relaxed"
                        />
                        {generatedEmail && (
                            <Button
                                variant="ghost"
                                className="absolute top-2 right-2 h-8 w-8 bg-background/80 backdrop-blur-sm p-0"
                                onClick={handleCopy}
                            >
                                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                            </Button>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
