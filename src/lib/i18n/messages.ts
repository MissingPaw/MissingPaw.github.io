export interface LocaleMessages {
  common: {
    all: string;
    copyToClipboard: string;
  };
  navigation: {
    openMainMenu: string;
  };
  theme: {
    system: string;
    light: string;
    dark: string;
    currentTheme: string;
    cycleTheme: string;
  };
  profile: {
    email: string;
    location: string;
    workAddress: string;
    click: string;
    googleMap: string;
    send: string;
    sendEmail: string;
    researchInterests: string;
    education: string;
    experience: string;
    educationAndExperience: string;
    like: string;
    liked: string;
    thanks: string;
  };
  home: {
    about: string;
    researchTopics: [string, string, string];
    news: string;
    selectedPublications: string;
    viewAll: string;
  };
  publications: {
    searchPlaceholder: string;
    filters: string;
    year: string;
    type: string;
    noResults: string;
    abstract: string;
    bibtex: string;
    code: string;
    pdf: string;
    categories: {
      publication: string;
      workingPaper: string;
      workInProgress: string;
    };
  };
  footer: {
    lastUpdated: string;
    builtWithPrism: string;
  };
  visitorCounter: {
    visitor: string;
    visitors: string;
    views: string;
    ariaLabel: string;
  };
}

const en: LocaleMessages = {
  common: {
    all: 'All',
    copyToClipboard: 'Copy to clipboard',
  },
  navigation: {
    openMainMenu: 'Open main menu',
  },
  theme: {
    system: 'System',
    light: 'Light',
    dark: 'Dark',
    currentTheme: 'Current theme',
    cycleTheme: 'Click to cycle theme',
  },
  profile: {
    email: 'Email',
    location: 'Location',
    workAddress: 'Work Address',
    click: 'Click',
    googleMap: 'Google Map',
    send: 'Send',
    sendEmail: 'Send Email',
    researchInterests: 'Research Interests',
    education: 'Education',
    experience: 'Experience',
    educationAndExperience: 'Education & Experience',
    like: 'Like',
    liked: 'Liked',
    thanks: 'Thanks!',
  },
  home: {
    about: 'About',
    researchTopics: ['Population aging', 'Banking', 'Macro-finance'],
    news: 'News',
    selectedPublications: 'Selected Publications',
    viewAll: 'View All',
  },
  publications: {
    searchPlaceholder: 'Search research...',
    filters: 'Filters',
    year: 'Year',
    type: 'Type',
    noResults: 'No research items found matching your criteria.',
    abstract: 'Abstract',
    bibtex: 'BibTeX',
    code: 'Code',
    pdf: 'PDF',
    categories: {
      publication: 'Publications',
      workingPaper: 'Working Papers',
      workInProgress: 'Work in Progress',
    },
  },
  footer: {
    lastUpdated: 'Last updated',
    builtWithPrism: 'Built with PRISM',
  },
  visitorCounter: {
    visitor: 'visitor',
    visitors: 'visitors',
    views: 'views',
    ariaLabel: 'Total unique visitors',
  },
};

const zh: LocaleMessages = {
  common: {
    all: '全部',
    copyToClipboard: '复制到剪贴板',
  },
  navigation: {
    openMainMenu: '打开主菜单',
  },
  theme: {
    system: '跟随系统',
    light: '浅色',
    dark: '深色',
    currentTheme: '当前主题',
    cycleTheme: '点击切换主题',
  },
  profile: {
    email: '邮箱',
    location: '地址',
    workAddress: '办公地址',
    click: '点击',
    googleMap: '谷歌地图',
    send: '发送',
    sendEmail: '发送邮件',
    researchInterests: '研究兴趣',
    education: '教育经历',
    experience: '工作经历',
    educationAndExperience: '教育与工作经历',
    like: '点赞',
    liked: '已点赞',
    thanks: '感谢支持！',
  },
  home: {
    about: '关于我',
    researchTopics: ['人口老龄化', '银行', '宏观金融'],
    news: '动态',
    selectedPublications: '精选论文',
    viewAll: '查看全部',
  },
  publications: {
    searchPlaceholder: '搜索研究论文...',
    filters: '筛选',
    year: '年份',
    type: '类型',
    noResults: '没有找到符合条件的研究论文。',
    abstract: '摘要',
    bibtex: 'BibTeX',
    code: '代码',
    pdf: 'PDF',
    categories: {
      publication: 'Publications',
      workingPaper: 'Working Papers',
      workInProgress: 'Work in Progress',
    },
  },
  footer: {
    lastUpdated: '最近更新',
    builtWithPrism: '由 PRISM 构建',
  },
  visitorCounter: {
    visitor: '位访客',
    visitors: '位访客',
    views: '次浏览',
    ariaLabel: '累计独立访客数',
  },
};

export const messages: Record<string, LocaleMessages> = {
  en,
  zh,
};

export function getMessages(locale: string): LocaleMessages {
  return messages[locale] || en;
}
