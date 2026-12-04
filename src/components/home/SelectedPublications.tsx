'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { Publication } from '@/types/publication';
import { useMessages } from '@/lib/i18n/useMessages';
import FormattedBibTeXText from '@/components/publications/FormattedBibTeXText';

interface SelectedPublicationsProps {
    publications: Publication[];
    title?: string;
    viewAllHref?: string;
    enableOnePageMode?: boolean;
}

export default function SelectedPublications({
    publications,
    title,
    viewAllHref,
    enableOnePageMode = false,
}: SelectedPublicationsProps) {
    const messages = useMessages();
    const resolvedTitle = title || messages.home.selectedPublications;
    const resolvedHref = enableOnePageMode ? '/#research' : (viewAllHref || '/research');

    if (publications.length === 0) {
        return null;
    }

    return (
        <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
        >
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-serif font-bold text-primary">{resolvedTitle}</h2>
                <Link
                    href={resolvedHref}
                    prefetch={true}
                    className="text-accent hover:text-accent-dark text-sm font-medium transition-colors duration-200 px-3 py-1 rounded-full hover:bg-accent/10"
                >
                    {messages.home.viewAll} →
                </Link>
            </div>
            <div className="space-y-4">
                {publications.map((pub, index) => {
                    const venue = pub.journal || pub.conference;
                    const showPdf = Boolean(
                        pub.pdfUrl && (pub.category === 'publication' || pub.category === 'working-paper')
                    );
                    const isLocalPdf = Boolean(pub.pdfUrl?.startsWith('/'));
                    const pdfFilename = `${pub.title.replace(/[\\/:*?"<>|]/g, '').trim()}.pdf`;

                    return (
                        <motion.div
                            key={pub.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.08 * index }}
                            className="bg-neutral-100 dark:bg-neutral-800 px-7 py-6 rounded-[40px] transition-colors duration-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-700/80"
                        >
                            <h3 className="font-semibold text-primary mb-2 leading-tight">
                                <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
                            </h3>
                            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">
                                {pub.authors.map((author, idx) => (
                                    <span key={idx}>
                                        <span className={`${author.isHighlighted ? 'font-semibold text-accent' : ''} ${author.isCoAuthor ? `underline underline-offset-4 ${author.isHighlighted ? 'decoration-accent' : 'decoration-neutral-400'}` : ''}`}>
                                            {author.name}
                                        </span>
                                        {author.isCorresponding && (
                                            <sup className={`ml-0 ${author.isHighlighted ? 'text-accent' : 'text-neutral-600 dark:text-neutral-400'}`}>†</sup>
                                        )}
                                        {idx < pub.authors.length - 1 && ', '}
                                    </span>
                                ))}
                            </p>
                            {(venue || pub.statusNote || pub.year > 0) && (
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm mb-2">
                                    {venue && (
                                        <span className="text-neutral-700 dark:text-neutral-300 font-medium">
                                            {venue}{pub.year > 0 ? ` (${pub.year})` : ''}
                                        </span>
                                    )}
                                    {!venue && pub.year > 0 && (
                                        <span className="text-neutral-600 dark:text-neutral-400 tabular-nums">
                                            {pub.year}
                                        </span>
                                    )}
                                    {pub.statusNote && (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent/12 text-accent-dark dark:text-accent">
                                            {pub.statusNote}
                                        </span>
                                    )}
                                </div>
                            )}
                            {pub.description && (
                                <p className={`text-sm text-neutral-500 dark:text-neutral-400 line-clamp-2 text-justify hyphens-auto ${showPdf ? 'mb-3.5' : ''}`}>
                                    {pub.description}
                                </p>
                            )}
                            {showPdf && pub.pdfUrl && (
                                <div className="flex flex-wrap gap-2">
                                    <a
                                        href={pub.pdfUrl}
                                        download={isLocalPdf ? pdfFilename : undefined}
                                        target={isLocalPdf ? undefined : '_blank'}
                                        rel={isLocalPdf ? undefined : 'noopener noreferrer'}
                                        className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-neutral-700/80 text-neutral-700 dark:text-neutral-200 hover:bg-accent hover:text-white transition-colors"
                                    >
                                        <ArrowDownTrayIcon className="h-3 w-3 mr-1.5" />
                                        {messages.publications.pdf}
                                    </a>
                                </div>
                            )}
                        </motion.div>
                    );
                })}
            </div>
        </motion.section>
    );
}
