export interface AppSchemaOptions {
  name: string;
  description: string;
  operatingSystem?: string;
  applicationCategory?: string;
  offers?: {
    price: string;
    priceCurrency: string;
  };
  url?: string;
  downloadUrl?: string;
  screenshot?: string[];
  aggregateRating?: {
    ratingValue: string;
    reviewCount: string;
    bestRating?: string;
  };
  author?: {
    name: string;
    url: string;
  };
}

export interface ArticleSchemaOptions {
  title: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified?: string;
  author?: string;
  image?: string;
}

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "DoIT Studio",
    "alternateName": "DoIT-Studio",
    "url": "https://doitstudio.tech",
    "logo": "https://doitstudio.tech/brand/developer-icon-512x512.jpg",
    "description": "Coaching ứng dụng AI vào công việc và đời sống, cùng các ứng dụng và game do Thành Lê phát triển.",
    "founder": {
      "@type": "Person",
      "name": "Thành Lê",
      "jobTitle": "Founder",
      "url": "https://doitstudio.tech/profile/"
    },
    "sameAs": [
      "https://facebook.com/doitstudio"
    ]
  };
}

export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "DoIT Studio",
    "alternateName": "DoIT-Studio",
    "url": "https://doitstudio.tech",
    "description": "Coaching ứng dụng AI, bài viết cho người mới, các ứng dụng và game của DoIT Studio."
  };
}

export function getBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url
    }))
  };
}

export function getSoftwareAppSchema(app: AppSchemaOptions) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": app.name,
    "operatingSystem": app.operatingSystem || "iOS, Android",
    "applicationCategory": app.applicationCategory || "UtilitiesApplication",
    "offers": {
      "@type": "Offer",
      "price": app.offers?.price || "0",
      "priceCurrency": app.offers?.priceCurrency || "VND"
    },
    "description": app.description,
    ...(app.url && { "url": app.url }),
    ...(app.downloadUrl && { "downloadUrl": app.downloadUrl }),
    ...(app.screenshot && { "screenshot": app.screenshot }),
    ...(app.aggregateRating && {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": app.aggregateRating.ratingValue,
        "reviewCount": app.aggregateRating.reviewCount,
        "bestRating": app.aggregateRating.bestRating || "5"
      }
    }),
    ...(app.author && {
      "author": {
        "@type": "Organization",
        "name": app.author.name,
        "url": app.author.url
      }
    })
  };
}

export function getCourseAndServiceSchema() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "name": "Thành Lê",
      "jobTitle": "Founder & Principal Engineer",
      "url": "https://doitstudio.tech/profile",
      "worksFor": {
        "@type": "Organization",
        "name": "DoIT-Studio",
        "url": "https://doitstudio.tech"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "IT & AI Coaching 1-on-1: AI-Augmented Developer Workflows",
      "description": "Đào tạo kỹ sư phần mềm làm chủ AI-assisted coding (Cursor, Claude, Gemini, Antigravity), tư duy kiến trúc và nhân bản năng suất thực tế.",
      "provider": {
        "@type": "Organization",
        "name": "DoIT-Studio",
        "sameAs": "https://doitstudio.tech"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": "Tư Vấn Kiến Trúc & Phát Triển Phần Mềm May Đo Cho SME",
      "provider": {
        "@type": "Organization",
        "name": "DoIT-Studio",
        "url": "https://doitstudio.tech"
      },
      "serviceType": "Software Development & Architecture Consultation",
      "description": "Tư vấn kiến trúc công nghệ, phát triển web/app theo đơn đặt hàng và tự động hóa quy trình nghiệp vụ nội bộ."
    }
  ];
}

export function getCoachingServiceSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Coaching ứng dụng AI vào công việc và đời sống",
    "serviceType": "Coaching và training ứng dụng AI",
    "description": "Hướng dẫn dùng AI bằng chính việc của người học, dành cho người đi làm, chủ kinh doanh, sinh viên và gia đình.",
    "url": "https://doitstudio.tech/coaching/",
    "provider": {
      "@type": "Organization",
      "name": "DoIT Studio",
      "url": "https://doitstudio.tech"
    }
  };
}

export function getArticleSchema(article: ArticleSchemaOptions) {
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "headline": article.title,
    "description": article.description,
    "url": article.url,
    "datePublished": article.datePublished,
    "dateModified": article.dateModified || article.datePublished,
    "author": {
      "@type": "Person",
      "name": article.author || "Justin Le",
      "url": "https://doitstudio.tech/profile"
    },
    "publisher": {
      "@type": "Organization",
      "name": "DoIT-Studio",
      "logo": {
        "@type": "ImageObject",
        "url": "https://doitstudio.tech/brand/developer-icon-512x512.jpg"
      }
    },
    "image": article.image || "https://doitstudio.tech/brand/developer-header-4096x2304.jpg"
  };
}
