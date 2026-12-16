'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowDownTrayIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';
import { Publication, ResearchCategory } from '@/types/publication';
import { formatPublicationCitation, getDoiHref } from '@/lib/utils';
import { useMessages } from '@/lib/i18n/useMessages';
import FormattedBibTeXText from '@/components/publications/FormattedBibTeXText';
import { MAGIC_MOVE_SPRING, MAGIC_MOVE_TRANSITION } from '@/lib/motion';

interface SelectedPublicationsProps {
    publications: Publication[];
    title?: string;
    category?: ResearchCategory;
    viewAllHref?: string;
    enableOnePageMode?: boolean;
}

export default function SelectedPublications({
    publications,
    title,
    category,
    viewAllHref,
    enableOnePageMode = false,
}: SelectedPublicationsProps) {
    const messages = useMessages();
    const resolvedTitle = title || messages.home.selectedPublications;
    const resolvedHref = enableOnePageMode ? '/#research' : (viewAllHref || '/research');
    const enableCrossPageMagicMove = !enableOnePageMode;

    if (publications.length === 0) {
        return null;
    }

    return (
        <section>
            <div className="flex items-center justify-between mb-4">
                <motion.h2
                    layout={enableCrossPageMagicMove ? 'position' : undefined}
                    layoutId={enableCrossPageMagicMove && category ? `research-section-title-${category}` : undefined}
                    transition={MAGIC_MOVE_TRANSITION}
                    className="text-2xl font-serif font-bold text-primary"
                >
                    {resolvedTitle}
                </motion.h2>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                    <Link
                        href={resolvedHref}
                        prefetch={true}
                        className="text-accent hover:text-accent-dark text-sm font-medium transition-colors duration-200 px-3 py-1 rounded-full hover:bg-accent/10"
                    >
                        {messages.home.viewAll} →
                    </Link>
                </motion.div>
            </div>
            <div className="flex flex-col gap-4">
                {publications.map((pub) => {
                    const venue = pub.journal || pub.conference;
                    const citationText = formatPublicationCitation(pub);
                    const showPdf = Boolean(
                        pub.pdfUrl && (pub.category === 'publication' || pub.category === 'working-paper')
                    );
                    const doiHref = getDoiHref(pub.doi);
                    const hasMeta = Boolean(citationText || pub.statusNote);
                    const hasActions = Boolean(showPdf || doiHref);
                    const isLocalPdf = Boolean(pub.pdfUrl?.startsWith('/'));
                    const pdfFilename = `${pub.title.replace(/[\\/:*?"<>|]/g, '').trim()}.pdf`;

                    return (
                        <motion.div
                            key={pub.id}
                            layout={enableCrossPageMagicMove}
                            layoutId={enableCrossPageMagicMove ? `research-card-${pub.id}` : undefined}
                            transition={MAGIC_MOVE_TRANSITION}
                            style={{ borderRadius: 40 }}
                            className="bg-neutral-100 dark:bg-neutral-800 px-7 py-6 transition-colors duration-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-700/80"
                        >
                            <motion.div
                                layout={enableCrossPageMagicMove ? 'position' : undefined}
                                transition={{ layout: MAGIC_MOVE_SPRING }}
                            >
                                <h3 className="font-semibold text-primary mb-2 leading-tight">
                                    <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
                                </h3>
                                <p className={`text-sm text-neutral-600 dark:text-neutral-400 ${hasMeta ? 'mb-1.5' : hasActions ? 'mb-3.5' : ''}`}>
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
                                {hasMeta && (
                                    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-sm ${hasActions ? 'mb-3.5' : ''}`}>
                                        {citationText && (
                                            <span className={venue ? 'text-neutral-700 dark:text-neutral-300 font-medium' : 'text-neutral-600 dark:text-neutral-400 tabular-nums'}>
                                                {citationText}
                                            </span>
                                        )}
                                        {pub.statusNote && (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent/12 text-accent-dark dark:text-accent">
                                                {pub.statusNote}
                                            </span>
                                        )}
                                    </div>
                                )}
                                {hasActions && (
                                    <div className="flex flex-wrap gap-2">
                                        {showPdf && pub.pdfUrl && (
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
                                        )}
                                        {doiHref && (
                                            <a
                                                href={doiHref}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-neutral-700/80 text-neutral-700 dark:text-neutral-200 hover:bg-accent hover:text-white transition-colors"
                                            >
                                                <ArrowTopRightOnSquareIcon className="h-3 w-3 mr-1.5" />
                                                DOI
                                            </a>
                                        )}
                                    </div>
                                )}
                            </motion.div>
                        </motion.div>
                    );
                })}
            </div>
        </section>
    );
}
