'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import type { SiteConfig } from '@/lib/config';
import { useMessages } from '@/lib/i18n/useMessages';

export interface TimelineItem {
    title: string;
    institution: string;
    period: string;
    kind?: 'education' | 'experience';
}

interface ProfileProps {
    author: SiteConfig['author'];
    social: Pick<SiteConfig['social'], 'google_scholar' | 'orcid'>;
    timeline?: TimelineItem[];
}

export default function Profile({ author, social, timeline }: ProfileProps) {
    const messages = useMessages();
    const hasTimeline = Boolean(timeline && timeline.length > 0);
    const academicLinks = [
        { href: social.google_scholar, label: 'Google Scholar', icon: '/academic-links/google-scholar.webp' },
        { href: social.orcid, label: 'ORCID', icon: '/academic-links/orcid.svg' },
    ].filter(({ href }) => Boolean(href));

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="academic-profile lg:pb-6"
        >
            {/* Existing author portrait */}
            <div className="academic-portrait">
                <Image
                    src={author.avatar}
                    alt={author.name}
                    width={256}
                    height={256}
                    className="w-full h-full object-cover object-center"
                    priority
                />
            </div>

            {/* Name and Title */}
            <div className="academic-identity">
                <h1 className="academic-name">
                    {author.name}
                </h1>
                <p className="text-base text-accent font-medium mb-1">
                    {author.title}
                </p>
                {author.department && (
                    <p className="text-[13px] xl:text-sm text-neutral-600 dark:text-neutral-400 leading-snug">
                        {author.department}
                    </p>
                )}
                <p className="text-[13px] xl:text-sm text-neutral-600 dark:text-neutral-400 leading-snug">
                    {author.institution}
                </p>
                {academicLinks.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                        {academicLinks.map(({ href, label, icon }) => (
                            <a key={label} className="editorial-link inline-flex min-h-6 items-center gap-1.5 whitespace-nowrap text-sm" href={href}>
                                <Image src={icon} alt="" width={16} height={16} className="shrink-0" unoptimized />
                                {label}
                            </a>
                        ))}
                    </div>
                )}
            </div>

            {/* Unified Chronological Education & Experience Timeline */}
            {hasTimeline && (
                <div className="academic-timeline">
                    <h3 className="text-sm font-semibold tracking-wide text-primary mb-3.5">
                        {messages.profile.educationAndExperience}
                    </h3>
                    <div className="relative pl-4 space-y-3">
                        {timeline!.length > 1 && (
                            <div
                                className="absolute left-[3px] top-1.5 bottom-1.5 w-px bg-neutral-300/80 dark:bg-neutral-700"
                                aria-hidden="true"
                            />
                        )}
                        {timeline!.map((item, index) => {
                            const isExperience = item.kind === 'experience';
                            return (
                                <div key={index} className="relative leading-snug">
                                    <span
                                        className={`absolute -left-4 top-1.5 h-[7px] w-[7px] rounded-full ${
                                            isExperience
                                                ? 'bg-accent'
                                                : 'bg-neutral-400 dark:bg-neutral-500'
                                        }`}
                                        aria-hidden="true"
                                    />
                                    <div className="flex items-baseline justify-between gap-2">
                                        <span className="text-[11px] font-medium text-neutral-600 tabular-nums">
                                            {item.period}
                                        </span>
                                        {item.kind && (
                                            <span className="text-[10px] text-neutral-600 capitalize flex-shrink-0">
                                                {item.kind}
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-[13px] font-medium text-primary leading-tight mt-0.5">
                                        {item.title}
                                    </div>
                                    <div className="text-xs text-neutral-600 dark:text-neutral-400 leading-tight mt-0.5">
                                        {item.institution}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </motion.div>
    );
}
