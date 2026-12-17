/**
 * ============================================================================
 * ANIMEX ANIMAL HEALTH CARE — CENTRAL WEBSITE MEDIA & BRAND CONFIG
 * ============================================================================
 * Later, when you have your real company photos, product videos, and social
 * links ready, just replace the values in this ONE file (takes 5–10 minutes!).
 */

export const SITE_CONFIG = {
  brandShortName: 'ANIMEX',
  brandFullName: 'ANIMEX ANIMAL HEALTH CARE PRIVATE LIMITED',
  tagline: 'Healthy Animals... Prosperous Farms!',

  // Replace with your live custom domain once purchased (e.g. 'https://animexanimalhealth.in')
  liveWebsiteUrl: 'https://animex-animal-health-care-private-limited.vercel.app',

  // Hero Slider Images (Place real farm / facility / product banner images in public/images/)
  heroImages: {
    slide1: '/images/gallery/dairy-herd.jpg',
    slide2: '/images/gallery/dairy-cattle.jpg',
    slide3: '/images/gallery/lab-assay.jpg',
    slide4: '/images/milkymex-ds.jpg',
  },

  // Company Video Showcase (6 editable videos in Admin Portal -> Settings -> About Us Media)
  companyVideoUrl: '/videos/animex-company-showcase.mp4',
  companyVideoTitle: 'Inside ANIMEX: Quality Labs, Formulations & Farm Walkthroughs',
  companyVideos: [
    {
      id: 'vid-1',
      title: 'Dairy Herd Vitality & CALCIMEX-GOLD Nutrition',
      caption: 'Supporting lactating dairy cows & buffaloes with liquid calcium and bio-available phosphorus.',
      badge: 'Dairy Yield',
      url: '/videos/animex-company-showcase.mp4',
      poster: '/images/calcimex-gold.jpg',
    },
    {
      id: 'vid-2',
      title: 'Liquid Tonic & Hepatic Bio-Assay Verification',
      caption: 'Controlled formulation consistency checks for oral calcium, liver tonics & herbal solutions.',
      badge: 'Quality Lab',
      url: '/videos/liquid-formulation-assay.mp4',
      poster: '/images/gallery/liquid-assay.jpg',
    },
    {
      id: 'vid-3',
      title: 'Microscopic Screening & GMP Batch Control',
      caption: 'Raw material purity screening and chelated mineral ratio verification before bottling.',
      badge: 'GMP Standards',
      url: '/videos/quality-control-lab.mp4',
      poster: '/images/gallery/lab-assay.jpg',
    },
    {
      id: 'vid-4',
      title: 'Pasture Herd Management & Chelated Minerals',
      caption: 'Improving daily milk FAT, SNF, reproductive regularity and immunity with MILKYMEX-DS.',
      badge: 'Farm Advisory',
      url: '/videos/dairy-cow-nutrition.mp4',
      poster: '/images/gallery/dairy-herd.jpg',
    },
    {
      id: 'vid-5',
      title: 'Dairy Barn Metabolic & Post-Calving Care',
      caption: 'Preventing hypocalcemia (Milk Fever) and supporting rapid post-partum lactation recovery.',
      badge: 'Clinical Care',
      url: '/videos/cattle-farm-herd.mp4',
      poster: '/images/gallery/dairy-cattle.jpg',
    },
    {
      id: 'vid-6',
      title: 'Goat & Sheep Rumen Health & Growth Support',
      caption: 'Enhancing appetite, digestion and healthy weight gain across small ruminant farms.',
      badge: 'Goat & Sheep',
      url: '/videos/goat-sheep-health.mp4',
      poster: '/images/gallery/goat-farm.jpg',
    },
  ],

  // Per-Product Demo Video URLs (Optional — map by product ID or SKU)
  productVideos: {
    'prod-1': '/videos/animex-company-showcase.mp4',
    'prod-2': '/videos/cattle-farm-herd.mp4',
    'prod-3': '/videos/liquid-formulation-assay.mp4',
    'prod-4': '/videos/quality-control-lab.mp4',
    'prod-5': '/videos/dairy-cow-nutrition.mp4',
    'prod-6': '/videos/goat-sheep-health.mp4',
  } as Record<string, string>,

  // Company Facility, Office & Quality Lab Photos (Also editable directly from Admin Portal Settings)
  aboutGallery: [
    {
      id: 'gal-1',
      title: 'Flagship Veterinary Formulations — Kopargaon',
      caption: 'Standardized liquid calcium, oral gel, liver tonics & chelated mineral packs.',
      badge: 'Product Line',
      image: '/images/calcimex-gold.jpg',
    },
    {
      id: 'gal-2',
      title: 'Microscopic Screening & GMP Control',
      caption: 'Hygienic ingredient testing and sealed batch-coded veterinary production.',
      badge: 'Manufacturing',
      image: '/images/gallery/manufacturing-lab.jpg',
    },
    {
      id: 'gal-3',
      title: 'Quality Control & Bio-Assay Lab',
      caption: 'Liquid potency, trace mineral chelation, and shelf-stability verification.',
      badge: 'Quality Lab',
      image: '/images/gallery/lab-assay.jpg',
    },
    {
      id: 'gal-4',
      title: 'Maharashtra Dairy Field Advisory',
      caption: 'Direct farm visits & pasture dairy nutrition guidance across Maharashtra.',
      badge: 'Field Support',
      image: '/images/gallery/dairy-herd.jpg',
    },
    {
      id: 'gal-5',
      title: 'High-Yield Herd Nutrition Trials',
      caption: 'Field monitoring for milk FAT, SNF, post-calving strength & conception rates.',
      badge: 'Field Trials',
      image: '/images/gallery/dairy-cattle.jpg',
    },
    {
      id: 'gal-6',
      title: 'Regional Stockist & Cold-Dry Dispatch',
      caption: 'Inventory-checked storage and rapid 2–5 day distributor fulfillment across India.',
      badge: 'Logistics Hub',
      image: '/images/gallery/warehouse-dispatch.jpg',
    },
  ],

  // Social Media & Google Maps Links (Replace with your official live profile URLs once created)
  socialLinks: {
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Bahadurpur+Kopargaon+Ahmednagar+Maharashtra+423605',
    facebook: 'https://www.facebook.com/animexanimalhealthcare',
    instagram: 'https://www.instagram.com/animexanimalhealthcare',
    youtube: 'https://www.youtube.com/@animexanimalhealthcare',
  },
};
