'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
    MagnifyingGlassIcon,
    FunnelIcon,
    CalendarIcon,
    BookOpenIcon,
    ClipboardDocumentIcon,
    DocumentTextIcon,
    ArrowDownTrayIcon,
    CheckIcon,
} from '@heroicons/react/24/outline';
import { Publication, ResearchCategory } from '@/types/publication';
import { PublicationPageConfig } from '@/types/page';
import { cn } from '@/lib/utils';
import { useMessages } from '@/lib/i18n/useMessages';
import FormattedBibTeXText from './FormattedBibTeXText';
import { MAGIC_MOVE_SPRING, MAGIC_MOVE_TRANSITION, PILL_SPRING } from '@/lib/motion';

interface PublicationsListProps {
    config: PublicationPageConfig;
    publications: Publication[];
    embedded?: boolean;
}

const CATEGORY_ORDER: ResearchCategory[] = [
    'publication',
    'working-paper',
    'work-in-progress',
];

const CATEGORY_ANCHORS: Record<ResearchCategory, string> = {
    'publication': 'publications',
    'working-paper': 'working-papers',
    'work-in-progress': 'work-in-progress',
};

export default function PublicationsList({ config, publications, embedded = false }: PublicationsListProps) {
    const messages = useMessages();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<ResearchCategory | 'all'>('all');
    const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
    const [showFilters, setShowFilters] = useState(false);
    const [expandedBibtexId, setExpandedBibtexId] = useState<string | null>(null);
    const [expandedAbstractId, setExpandedAbstractId] = useState<string | null>(null);
    const [copiedBibtexId, setCopiedBibtexId] = useState<string | null>(null);

    const categoryLabels: Record<ResearchCategory, string> = useMemo(() => ({
        'publication': messages.publications.categories.publication,
        'working-paper': messages.publications.categories.workingPaper,
        'work-in-progress': messages.publications.categories.workInProgress,
    }), [messages]);

    // Extract unique valid years (> 0) for filter
    const years = useMemo(() => {
        const uniqueYears = Array.from(new Set(publications.map(p => p.year).filter(y => y > 0)));
        return uniqueYears.sort((a, b) => b - a);
    }, [publications]);

    // Total counts per category (for pill labels)
    const categoryCounts = useMemo(() => {
        const counts: Record<ResearchCategory, number> = {
            'publication': 0,
            'working-paper': 0,
            'work-in-progress': 0,
        };
        publications.forEach(p => {
            counts[p.category] = (counts[p.category] || 0) + 1;
        });
        return counts;
    }, [publications]);

    // Filter publications
    const filteredPublications = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return publications.filter(pub => {
            const matchesSearch =
                !query ||
                pub.title.toLowerCase().includes(query) ||
                pub.authors.some(author => author.name.toLowerCase().includes(query)) ||
                pub.journal?.toLowerCase().includes(query) ||
                pub.conference?.toLowerCase().includes(query) ||
                pub.statusNote?.toLowerCase().includes(query) ||
                pub.description?.toLowerCase().includes(query);

            const matchesCategory = selectedCategory === 'all' || pub.category === selectedCategory;
            const matchesYear = selectedYear === 'all' || pub.year === selectedYear;

            return matchesSearch && matchesCategory && matchesYear;
        });
    }, [publications, searchQuery, selectedCategory, selectedYear]);

    // Group filtered entries by category in canonical order
    const groupedSections = useMemo(() => {
        const categoriesToShow = selectedCategory === 'all' ? CATEGORY_ORDER : [selectedCategory];
        return categoriesToShow
            .map(category => ({
                category,
                anchor: CATEGORY_ANCHORS[category],
                label: categoryLabels[category],
                items: filteredPublications.filter(pub => pub.category === category),
            }))
            .filter(section => section.items.length > 0);
    }, [categoryLabels, filteredPublications, selectedCategory]);

    const handleCopyBibtex = (id: string, bibtex: string) => {
        navigator.clipboard.writeText(bibtex);
        setCopiedBibtexId(id);
        setTimeout(() => {
            setCopiedBibtexId(prev => (prev === id ? null : prev));
        }, 1800);
    };

    const renderPaperCard = (pub: Publication) => {
        const venue = pub.journal || pub.conference;
        const showPdf = Boolean(
            pub.pdfUrl && (pub.category === 'publication' || pub.category === 'working-paper')
        );
        const isLocalPdf = Boolean(pub.pdfUrl?.startsWith('/'));
        const pdfFilename = `${pub.title.replace(/[\\/:*?"<>|]/g, '').trim()}.pdf`;

        return (
            <motion.div
                key={pub.id}
                layout
                layoutId={!embedded ? `research-card-${pub.id}` : undefined}
                initial={{ opacity: 0, y: 12, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.985 }}
                transition={MAGIC_MOVE_TRANSITION}
                style={{ borderRadius: 40 }}
                className="bg-neutral-100 dark:bg-neutral-800 px-7 py-6 transition-colors duration-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-700/80"
            >
                <motion.div
                    layout="position"
                    transition={{ layout: MAGIC_MOVE_SPRING }}
                    className="flex flex-col md:flex-row gap-6"
                >
                    {pub.preview && (
                        <div className="w-full md:w-48 flex-shrink-0">
                            <div className="aspect-video md:aspect-[4/3] relative rounded-[24px] overflow-hidden bg-neutral-200/70 dark:bg-neutral-700">
                                <Image
                                    src={`/papers/${pub.preview}`}
                                    alt={pub.title}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                />
                            </div>
                        </div>
                    )}
                    <div className="flex-grow">
                        <h3 className={`${embedded ? 'text-lg' : 'text-xl'} font-semibold text-primary mb-2 leading-tight`}>
                            <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
                        </h3>
                        <p className={`${embedded ? 'text-sm' : 'text-base'} text-neutral-600 dark:text-neutral-400 mb-2`}>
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
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm mb-3">
                                {venue && (
                                    <span className="font-medium text-neutral-800 dark:text-neutral-200">
                                        {venue}{pub.year > 0 ? `, ${pub.year}` : ''}
                                    </span>
                                )}
                                {!venue && pub.year > 0 && (
                                    <span className="font-medium text-neutral-600 dark:text-neutral-300 tabular-nums">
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
                            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4 leading-relaxed text-justify hyphens-auto">
                                {pub.description}
                            </p>
                        )}

                        {(showPdf || pub.doi || pub.code || pub.abstract || (pub.bibtex && pub.category !== 'work-in-progress')) && (
                            <div className="flex flex-wrap gap-2 mt-auto">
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
                                {pub.doi && (
                                    <a
                                        href={`https://doi.org/${pub.doi}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-neutral-700/80 text-neutral-700 dark:text-neutral-200 hover:bg-accent hover:text-white transition-colors"
                                    >
                                        DOI
                                    </a>
                                )}
                                {pub.code && (
                                    <a
                                        href={pub.code}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-neutral-700/80 text-neutral-700 dark:text-neutral-200 hover:bg-accent hover:text-white transition-colors"
                                    >
                                        {messages.publications.code}
                                    </a>
                                )}
                                {pub.abstract && (
                                    <button
                                        onClick={() => setExpandedAbstractId(expandedAbstractId === pub.id ? null : pub.id)}
                                        className={cn(
                                            'inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer',
                                            expandedAbstractId === pub.id
                                                ? 'bg-accent text-white'
                                                : 'bg-white dark:bg-neutral-700/80 text-neutral-700 dark:text-neutral-200 hover:bg-accent hover:text-white'
                                        )}
                                    >
                                        <DocumentTextIcon className="h-3 w-3 mr-1.5" />
                                        {messages.publications.abstract}
                                    </button>
                                )}
                                {pub.bibtex && pub.category !== 'work-in-progress' && (
                                    <button
                                        onClick={() => setExpandedBibtexId(expandedBibtexId === pub.id ? null : pub.id)}
                                        className={cn(
                                            'inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer',
                                            expandedBibtexId === pub.id
                                                ? 'bg-accent text-white'
                                                : 'bg-white dark:bg-neutral-700/80 text-neutral-700 dark:text-neutral-200 hover:bg-accent hover:text-white'
                                        )}
                                    >
                                        <BookOpenIcon className="h-3 w-3 mr-1.5" />
                                        {messages.publications.bibtex}
                                    </button>
                                )}
                            </div>
                        )}

                        <AnimatePresence initial={false}>
                            {expandedAbstractId === pub.id && pub.abstract ? (
                                <motion.div
                                    key="abstract"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{
                                        opacity: 1,
                                        height: 'auto',
                                        transition: {
                                            height: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
                                            opacity: { duration: 0.24, delay: 0.04, ease: 'easeOut' },
                                        },
                                    }}
                                    exit={{
                                        opacity: 0,
                                        height: 0,
                                        transition: {
                                            height: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                                            opacity: { duration: 0.16, ease: 'easeIn' },
                                        },
                                    }}
                                    className="overflow-hidden"
                                >
                                    <div className="pt-4">
                                        <div className="bg-white/85 dark:bg-neutral-900/60 rounded-[24px] px-6 py-4">
                                            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed text-justify hyphens-auto">
                                                {pub.abstract}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : null}
                            {expandedBibtexId === pub.id && pub.bibtex ? (
                                <motion.div
                                    key="bibtex"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{
                                        opacity: 1,
                                        height: 'auto',
                                        transition: {
                                            height: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
                                            opacity: { duration: 0.24, delay: 0.04, ease: 'easeOut' },
                                        },
                                    }}
                                    exit={{
                                        opacity: 0,
                                        height: 0,
                                        transition: {
                                            height: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                                            opacity: { duration: 0.16, ease: 'easeIn' },
                                        },
                                    }}
                                    className="overflow-hidden"
                                >
                                    <div className="pt-4">
                                        <div className="relative bg-white/85 dark:bg-neutral-900/60 rounded-[24px] px-6 py-4 pr-12">
                                            <pre className="text-xs text-neutral-600 dark:text-neutral-400 overflow-x-auto whitespace-pre-wrap font-mono">
                                                {pub.bibtex}
                                            </pre>
                                            <button
                                                onClick={() => handleCopyBibtex(pub.id, pub.bibtex || '')}
                                                className="absolute top-3 right-3 p-2 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-500 hover:text-accent transition-colors cursor-pointer"
                                                title={messages.common.copyToClipboard}
                                            >
                                                {copiedBibtexId === pub.id ? (
                                                    <CheckIcon className="h-4 w-4 text-success" />
                                                ) : (
                                                    <ClipboardDocumentIcon className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : null}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </motion.div>
        );
    };

    const categoryPillLayoutId = embedded ? 'embedded-research-category-pill' : 'research-category-pill';
    const yearPillLayoutId = embedded ? 'embedded-research-year-pill' : 'research-year-pill';

    return (
        <div>
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="mb-8"
            >
                <h1 className={`${embedded ? 'text-2xl' : 'text-4xl'} font-serif font-bold text-primary mb-4`}>
                    {config.title}
                </h1>
                {config.description && (
                    <p className={`${embedded ? 'text-base' : 'text-lg'} text-neutral-600 dark:text-neutral-400 max-w-2xl`}>
                        {config.description}
                    </p>
                )}
            </motion.div>

            {/* Search, Category Tabs, and Year Filter Controls */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
                className="mb-10"
            >
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                    <div className="relative flex-grow">
                        <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
                        <input
                            type="text"
                            placeholder={messages.publications.searchPlaceholder}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-11 pr-5 py-2.5 rounded-full bg-neutral-100 dark:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-accent/40 transition-colors duration-200"
                        />
                    </div>
                    {years.length > 0 && (
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={cn(
                                'flex items-center justify-center px-5 py-2.5 rounded-full transition-colors duration-200 cursor-pointer',
                                showFilters || selectedYear !== 'all'
                                    ? 'bg-accent text-white'
                                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/70 hover:text-primary'
                            )}
                        >
                            <FunnelIcon className="h-5 w-5 mr-2" />
                            {selectedYear !== 'all' ? `${messages.publications.year}: ${selectedYear}` : messages.publications.filters}
                        </button>
                    )}
                </div>

                {/* Category Filter Pills (Keynote-style sliding pill indicator) */}
                <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-neutral-100 dark:bg-neutral-800">
                    <button
                        onClick={() => setSelectedCategory('all')}
                        className={cn(
                            'relative px-4 py-1.5 text-sm font-medium rounded-full transition-colors duration-200 cursor-pointer',
                            selectedCategory === 'all'
                                ? 'text-background'
                                : 'text-neutral-600 dark:text-neutral-300 hover:text-primary'
                        )}
                    >
                        {selectedCategory === 'all' && (
                            <motion.span
                                layoutId={categoryPillLayoutId}
                                transition={PILL_SPRING}
                                className="absolute inset-0 rounded-full bg-primary shadow-sm"
                                aria-hidden="true"
                            />
                        )}
                        <span className="relative z-10">
                            {messages.common.all} ({publications.length})
                        </span>
                    </button>
                    {CATEGORY_ORDER.filter(category => categoryCounts[category] > 0).map(category => (
                        <button
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                            className={cn(
                                'relative px-4 py-1.5 text-sm font-medium rounded-full transition-colors duration-200 cursor-pointer',
                                selectedCategory === category
                                    ? 'text-background'
                                    : 'text-neutral-600 dark:text-neutral-300 hover:text-primary'
                            )}
                        >
                            {selectedCategory === category && (
                                <motion.span
                                    layoutId={categoryPillLayoutId}
                                    transition={PILL_SPRING}
                                    className="absolute inset-0 rounded-full bg-primary shadow-sm"
                                    aria-hidden="true"
                                />
                            )}
                            <span className="relative z-10">
                                {categoryLabels[category]} ({categoryCounts[category]})
                            </span>
                        </button>
                    ))}
                </div>

                <AnimatePresence initial={false}>
                    {showFilters && years.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{
                                opacity: 1,
                                height: 'auto',
                                transition: {
                                    height: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
                                    opacity: { duration: 0.24, delay: 0.04, ease: 'easeOut' },
                                },
                            }}
                            exit={{
                                opacity: 0,
                                height: 0,
                                transition: {
                                    height: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                                    opacity: { duration: 0.16, ease: 'easeIn' },
                                },
                            }}
                            className="overflow-hidden"
                        >
                            <div className="pt-4">
                                <div className="px-7 py-5 bg-neutral-100 dark:bg-neutral-800/70 rounded-[36px] flex flex-wrap gap-6">
                                    {/* Year Filter */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 flex items-center">
                                            <CalendarIcon className="h-4 w-4 mr-1.5" /> {messages.publications.year}
                                        </label>
                                        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-white/80 dark:bg-neutral-900/60">
                                            <button
                                                onClick={() => setSelectedYear('all')}
                                                className={cn(
                                                    'relative px-3.5 py-1 text-xs rounded-full transition-colors cursor-pointer',
                                                    selectedYear === 'all'
                                                        ? 'text-white font-medium'
                                                        : 'text-neutral-600 dark:text-neutral-300 hover:text-primary'
                                                )}
                                            >
                                                {selectedYear === 'all' && (
                                                    <motion.span
                                                        layoutId={yearPillLayoutId}
                                                        transition={PILL_SPRING}
                                                        className="absolute inset-0 rounded-full bg-accent shadow-sm"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                <span className="relative z-10">{messages.common.all}</span>
                                            </button>
                                            {years.map(year => (
                                                <button
                                                    key={year}
                                                    onClick={() => setSelectedYear(year)}
                                                    className={cn(
                                                        'relative px-3.5 py-1 text-xs rounded-full tabular-nums transition-colors cursor-pointer',
                                                        selectedYear === year
                                                            ? 'text-white font-medium'
                                                            : 'text-neutral-600 dark:text-neutral-300 hover:text-primary'
                                                    )}
                                                >
                                                    {selectedYear === year && (
                                                        <motion.span
                                                            layoutId={yearPillLayoutId}
                                                            transition={PILL_SPRING}
                                                            className="absolute inset-0 rounded-full bg-accent shadow-sm"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                    <span className="relative z-10">{year}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Grouped Research Sections with Magic Move layout transitions */}
            <div className="relative flex flex-col gap-12">
                <AnimatePresence mode="popLayout" initial={false}>
                    {groupedSections.length === 0 ? (
                        <motion.div
                            key="empty-results"
                            layout="position"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={MAGIC_MOVE_TRANSITION}
                            className="text-center py-12 text-neutral-500"
                        >
                            {messages.publications.noResults}
                        </motion.div>
                    ) : (
                        groupedSections.map(section => (
                            <motion.section
                                key={section.category}
                                id={section.anchor}
                                layout="position"
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10, scale: 0.985 }}
                                transition={MAGIC_MOVE_TRANSITION}
                                className="scroll-mt-32"
                            >
                                <motion.h2
                                    layout="position"
                                    layoutId={!embedded ? `research-section-title-${section.category}` : undefined}
                                    transition={MAGIC_MOVE_TRANSITION}
                                    className="text-2xl font-serif font-bold text-primary mb-5"
                                >
                                    {section.label}
                                </motion.h2>
                                <div className="flex flex-col gap-5">
                                    <AnimatePresence mode="popLayout" initial={false}>
                                        {section.items.map(pub => renderPaperCard(pub))}
                                    </AnimatePresence>
                                </div>
                            </motion.section>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
