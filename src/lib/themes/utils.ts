// Theme Utilities - Comprehensive Layout Generation
import { PageLayout, SectionConfig, SectionTypeV3 } from './types';

// Generate unique section ID
export const generateSectionId = (): string => {
  return `section-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Create a section config
export const createSection = (
  type: SectionTypeV3,
  settings: Record<string, unknown> = {},
  enabled: boolean = true
): SectionConfig => ({
  id: generateSectionId(),
  type,
  enabled,
  settings,
});

// ============================================
// FASHION THEME LAYOUTS
// ============================================

const getFashionZaraLayout = (): SectionConfig[] => [
  createSection('top-bar', {
    announcements: ['FREE SHIPPING ON ORDERS OVER $50', 'NEW ARRIVALS EVERY WEEK'],
    backgroundColor: '#000',
    textColor: '#fff',
  }),
  createSection('header', {
    isSticky: true,
    showSearch: true,
    showWishlist: true,
    style: 'minimal',
  }),
  createSection('hero-fullscreen', {
    title: 'SPRING | SUMMER',
    subtitle: '2025 COLLECTION',
    description: 'Explore the new season',
    backgroundImage: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1920',
    contentAlignment: 'center',
    height: 'full',
    textColor: '#fff',
    primaryCtaText: 'SHOP NOW',
    primaryCtaLink: '/products',
  }),
  createSection('category-grid', {
    title: '',
    columns: 4,
    categories: [
      { id: '1', name: 'WOMAN', image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600', link: '/category/woman' },
      { id: '2', name: 'MAN', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600', link: '/category/man' },
      { id: '3', name: 'KIDS', image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600', link: '/category/kids' },
      { id: '4', name: 'HOME', image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600', link: '/category/home' },
    ],
    style: 'minimal',
  }),
  createSection('product-grid', {
    title: 'NEW IN',
    subtitle: '',
    columns: 4,
    limit: 8,
    showPrice: true,
    showQuickView: false,
  }),
  createSection('hero-split', {
    title: 'ESSENTIALS',
    subtitle: 'Timeless pieces for every wardrobe',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200',
    ctaText: 'DISCOVER',
    ctaLink: '/collection/essentials',
    layout: 'imageRight',
  }),
  createSection('product-carousel', {
    title: 'TRENDING NOW',
    slidesToShow: 4,
    showArrows: true,
  }),
  createSection('newsletter', {
    title: 'NEWSLETTER',
    subtitle: 'Subscribe to receive updates, access to exclusive deals, and more.',
    style: 'minimal',
    inputPlaceholder: 'Enter your email',
  }),
  createSection('footer', {
    columns: 4,
    showSocial: true,
    showPayment: true,
  }),
];

const getFashionNikeLayout = (): SectionConfig[] => [
  createSection('top-bar', {
    announcements: ['FREE DELIVERY ON ORDERS $150+ | JOIN US TO UNLOCK EXCLUSIVE ACCESS'],
    backgroundColor: '#f5f5f5',
    textColor: '#111',
  }),
  createSection('header', {
    isSticky: true,
    showSearch: true,
    showWishlist: true,
    style: 'bold',
  }),
  createSection('hero-carousel', {
    slides: [
      { 
        id: '1', 
        title: 'AIR MAX DN', 
        subtitle: 'Dynamic Air. Unreal Comfort.', 
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1920',
        ctaText: 'SHOP',
        ctaLink: '/products',
      },
      { 
        id: '2', 
        title: 'JUST DO IT', 
        subtitle: 'Push your limits', 
        image: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1920',
        ctaText: 'EXPLORE',
        ctaLink: '/collection',
      },
    ],
    autoPlay: true,
    interval: 5000,
  }),
  createSection('category-grid', {
    title: 'FEATURED',
    columns: 3,
    categories: [
      { id: '1', name: 'Running', image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=600', link: '/category/running' },
      { id: '2', name: 'Training', image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600', link: '/category/training' },
      { id: '3', name: 'Lifestyle', image: 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=600', link: '/category/lifestyle' },
    ],
    style: 'bold',
  }),
  createSection('product-grid', {
    title: 'POPULAR RIGHT NOW',
    columns: 4,
    limit: 8,
    showBadges: true,
  }),
  createSection('promo-banner', {
    title: 'NIKE MEMBERSHIP',
    subtitle: 'Sign up for free. Get more.',
    backgroundColor: '#111',
    textColor: '#fff',
    ctaText: 'JOIN US',
    ctaLink: '/membership',
  }),
  createSection('product-carousel', {
    title: "DON'T MISS",
    slidesToShow: 4,
  }),
  createSection('trust-badges', {
    badges: [
      { icon: 'truck', text: 'Free Delivery' },
      { icon: 'refresh', text: 'Easy Returns' },
      { icon: 'shield', text: 'Secure Payment' },
    ],
  }),
  createSection('newsletter', {
    title: 'BE THE FIRST TO KNOW',
    subtitle: 'Sign up for Nike emails',
  }),
  createSection('footer', {}),
];

const getFashionMyTheresaLayout = (): SectionConfig[] => [
  createSection('top-bar', {
    announcements: ['COMPLIMENTARY SHIPPING & RETURNS'],
    backgroundColor: '#f8f8f8',
    textColor: '#000',
  }),
  createSection('header', {
    isSticky: true,
    showSearch: true,
    showWishlist: true,
    style: 'luxury',
  }),
  createSection('hero-fullscreen', {
    title: 'DESIGNER EDIT',
    subtitle: 'The Season\'s Most Coveted Pieces',
    backgroundImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1920',
    contentAlignment: 'center',
    height: 'large',
    overlay: true,
    primaryCtaText: 'SHOP THE EDIT',
  }),
  createSection('category-carousel', {
    title: 'SHOP BY DESIGNER',
    categories: [
      { id: '1', name: 'Gucci', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=300' },
      { id: '2', name: 'Prada', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300' },
      { id: '3', name: 'Saint Laurent', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=300' },
      { id: '4', name: 'Balenciaga', image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=300' },
    ],
    style: 'circle',
  }),
  createSection('product-grid', {
    title: 'NEW ARRIVALS',
    subtitle: 'Discover the latest from top designers',
    columns: 4,
    limit: 8,
    showDesigner: true,
  }),
  createSection('lookbook', {
    title: 'THE LOOKBOOK',
    images: [
      { id: '1', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800', caption: 'Resort Collection' },
      { id: '2', image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800', caption: 'Evening Wear' },
    ],
    layout: 'masonry',
  }),
  createSection('product-carousel', {
    title: 'EXCLUSIVE TO MYTHERESA',
    slidesToShow: 4,
  }),
  createSection('newsletter', {
    title: 'STAY IN THE KNOW',
    subtitle: 'Subscribe for exclusive access to new arrivals and private sales',
    style: 'elegant',
  }),
  createSection('footer', {}),
];

// ============================================
// BEAUTY THEME LAYOUTS  
// ============================================

const getBeautySephoraLayout = (): SectionConfig[] => [
  createSection('top-bar', {
    announcements: ['FREE SHIPPING ON $50+ | 3 FREE SAMPLES WITH EVERY ORDER'],
    backgroundColor: '#000',
    textColor: '#fff',
  }),
  createSection('header', {
    isSticky: true,
    showSearch: true,
    showWishlist: true,
    style: 'modern',
  }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'SUMMER GLOW', subtitle: 'New bronzers & highlights', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1920' },
      { id: '2', title: 'SKINCARE ESSENTIALS', subtitle: 'Your routine, elevated', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920' },
    ],
    autoPlay: true,
  }),
  createSection('category-carousel', {
    title: 'SHOP BY CATEGORY',
    categories: [
      { id: '1', name: 'Makeup', image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400' },
      { id: '2', name: 'Skincare', image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400' },
      { id: '3', name: 'Fragrance', image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400' },
      { id: '4', name: 'Hair', image: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=400' },
      { id: '5', name: 'Tools', image: 'https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=400' },
    ],
    style: 'circle',
  }),
  createSection('product-grid', {
    title: 'BESTSELLERS',
    subtitle: 'Most-loved products',
    columns: 4,
    limit: 8,
    showRating: true,
    showQuickView: true,
  }),
  createSection('before-after', {
    title: 'REAL RESULTS',
    subtitle: 'See the transformation',
    items: [
      { before: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=400', after: 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=400', product: 'Vitamin C Serum' },
    ],
  }),
  createSection('product-carousel', {
    title: 'JUST DROPPED',
    slidesToShow: 4,
    badge: 'NEW',
  }),
  createSection('testimonials', {
    title: 'BEAUTY INSIDER REVIEWS',
    testimonials: [
      { id: '1', name: 'Sarah M.', rating: 5, text: 'This changed my skin completely!', product: 'Hydrating Serum' },
      { id: '2', name: 'Jessica L.', rating: 5, text: 'My holy grail foundation', product: 'Soft Matte Foundation' },
    ],
    layout: 'carousel',
  }),
  createSection('newsletter', {
    title: 'JOIN BEAUTY INSIDER',
    subtitle: 'Get exclusive offers, birthday gifts, and more',
    buttonText: 'SIGN UP FREE',
  }),
  createSection('footer', {}),
];

const getBeautySweetCareLayout = (): SectionConfig[] => [
  createSection('top-bar', {
    announcements: ['FREE SHIPPING ON €49+ | AUTHENTIC PRODUCTS GUARANTEED'],
  }),
  createSection('header', { isSticky: true, showSearch: true }),
  createSection('hero-fullscreen', {
    title: 'KOREAN SKINCARE',
    subtitle: 'Discover the 10-step routine',
    backgroundImage: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=1920',
    contentAlignment: 'left',
  }),
  createSection('category-grid', {
    title: 'SHOP BY CONCERN',
    columns: 4,
    categories: [
      { id: '1', name: 'Anti-Aging', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400' },
      { id: '2', name: 'Hydration', image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400' },
      { id: '3', name: 'Acne', image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=400' },
      { id: '4', name: 'Brightening', image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400' },
    ],
  }),
  createSection('product-grid', {
    title: 'BESTSELLERS',
    columns: 4,
    limit: 8,
    showRating: true,
  }),
  createSection('ingredient-spotlight', {
    title: 'KEY INGREDIENTS',
    ingredients: [
      { name: 'Hyaluronic Acid', benefit: 'Deep hydration', image: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=300' },
      { name: 'Retinol', benefit: 'Anti-aging powerhouse', image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300' },
      { name: 'Niacinamide', benefit: 'Pore minimizing', image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=300' },
    ],
  }),
  createSection('testimonials', { title: 'CUSTOMER REVIEWS' }),
  createSection('newsletter', { title: 'GET 10% OFF YOUR FIRST ORDER' }),
  createSection('footer', {}),
];

const getBeautyHairStoreLayout = (): SectionConfig[] => [
  createSection('header', { isSticky: true, showSearch: true }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'SALON QUALITY AT HOME', subtitle: 'Professional haircare', image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1920' },
    ],
  }),
  createSection('category-grid', {
    title: 'SHOP BY HAIR TYPE',
    columns: 4,
    categories: [
      { id: '1', name: 'Fine Hair', image: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=400' },
      { id: '2', name: 'Curly Hair', image: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=400' },
      { id: '3', name: 'Color Treated', image: 'https://images.unsplash.com/photo-1560869713-da86a9ec0744?w=400' },
      { id: '4', name: 'Damaged Hair', image: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400' },
    ],
  }),
  createSection('product-grid', { title: 'TOP RATED', columns: 4, limit: 8 }),
  createSection('product-carousel', { title: 'PROFESSIONAL TOOLS', slidesToShow: 4 }),
  createSection('trust-badges', {}),
  createSection('newsletter', { title: 'EXPERT TIPS & EXCLUSIVE OFFERS' }),
  createSection('footer', {}),
];

// ============================================
// ELECTRONICS THEME LAYOUTS
// ============================================

const getElectronicsAmazonLayout = (): SectionConfig[] => [
  createSection('header', { isSticky: true, showSearch: true, searchStyle: 'expanded' }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'DEALS OF THE DAY', subtitle: 'Limited time offers', image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=1920' },
      { id: '2', title: 'NEW RELEASES', subtitle: 'Latest tech arrivals', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1920' },
    ],
    autoPlay: true,
  }),
  createSection('category-grid', {
    title: 'SHOP BY CATEGORY',
    columns: 6,
    categories: [
      { id: '1', name: 'Laptops', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300' },
      { id: '2', name: 'Phones', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300' },
      { id: '3', name: 'Audio', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300' },
      { id: '4', name: 'Gaming', image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=300' },
      { id: '5', name: 'Cameras', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300' },
      { id: '6', name: 'Smart Home', image: 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=300' },
    ],
    style: 'cards',
  }),
  createSection('flash-deals', {
    title: '⚡ LIGHTNING DEALS',
    subtitle: 'Ends in limited time',
    showCountdown: true,
  }),
  createSection('product-grid', { title: 'BEST SELLERS', columns: 5, limit: 10, showRating: true }),
  createSection('promo-banner', {
    title: 'PRIME BENEFITS',
    subtitle: 'Free delivery, exclusive deals & more',
    ctaText: 'JOIN PRIME',
  }),
  createSection('product-carousel', { title: 'RECOMMENDED FOR YOU', slidesToShow: 5 }),
  createSection('trust-badges', {
    badges: [
      { icon: 'shield', text: '2 Year Warranty' },
      { icon: 'truck', text: 'Fast Delivery' },
      { icon: 'refresh', text: 'Easy Returns' },
      { icon: 'headphones', text: '24/7 Support' },
    ],
  }),
  createSection('footer', {}),
];

const getElectronicsBHLayout = (): SectionConfig[] => [
  createSection('header', { isSticky: true, showSearch: true }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'PROFESSIONAL GEAR', subtitle: 'For creators who demand the best', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1920' },
    ],
  }),
  createSection('category-grid', {
    title: 'DEPARTMENTS',
    columns: 5,
    categories: [
      { id: '1', name: 'Photography', image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=300' },
      { id: '2', name: 'Video', image: 'https://images.unsplash.com/photo-1598153346810-860daa814c4b?w=300' },
      { id: '3', name: 'Audio', image: 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=300' },
      { id: '4', name: 'Lighting', image: 'https://images.unsplash.com/photo-1565618754154-c8011e5df2a6?w=300' },
      { id: '5', name: 'Computers', image: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=300' },
    ],
  }),
  createSection('product-grid', { title: 'FEATURED PRODUCTS', columns: 4, limit: 8 }),
  createSection('spec-comparison', {
    title: 'COMPARE CAMERAS',
    products: ['Canon EOS R5', 'Sony A7 IV', 'Nikon Z8'],
  }),
  createSection('product-carousel', { title: 'NEW ARRIVALS', slidesToShow: 4 }),
  createSection('trust-badges', {}),
  createSection('newsletter', { title: 'STAY UPDATED ON NEW GEAR' }),
  createSection('footer', {}),
];

const getElectronicsNeweggLayout = (): SectionConfig[] => [
  createSection('top-bar', { announcements: ['FREE SHIPPING ON $49+ | PRICE MATCH GUARANTEE'] }),
  createSection('header', { isSticky: true, showSearch: true }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'BUILD YOUR PC', subtitle: 'Custom gaming rigs', image: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=1920' },
    ],
  }),
  createSection('flash-deals', { title: 'SHELL SHOCKER DEALS', showCountdown: true }),
  createSection('category-grid', {
    title: 'COMPONENTS',
    columns: 6,
    categories: [
      { id: '1', name: 'GPUs', image: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=300' },
      { id: '2', name: 'CPUs', image: 'https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=300' },
      { id: '3', name: 'RAM', image: 'https://images.unsplash.com/photo-1562976540-1502c2145186?w=300' },
      { id: '4', name: 'Storage', image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=300' },
      { id: '5', name: 'Cases', image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=300' },
      { id: '6', name: 'PSUs', image: 'https://images.unsplash.com/photo-1591799265444-d66432b91588?w=300' },
    ],
  }),
  createSection('product-grid', { title: 'TOP RATED', columns: 5, limit: 10, showRating: true, showSpecs: true }),
  createSection('spec-comparison', { title: 'COMPARE SPECS' }),
  createSection('trust-badges', {}),
  createSection('footer', {}),
];

// ============================================
// JEWELRY THEME LAYOUTS
// ============================================

const getJewelrySwarovskiLayout = (): SectionConfig[] => [
  createSection('top-bar', { announcements: ['COMPLIMENTARY GIFT WRAPPING'] }),
  createSection('header', { isSticky: true, style: 'luxury' }),
  createSection('hero-fullscreen', {
    title: 'BRILLIANCE',
    subtitle: 'New Collection',
    backgroundImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1920',
    contentAlignment: 'center',
    overlay: true,
  }),
  createSection('category-carousel', {
    title: 'COLLECTIONS',
    categories: [
      { id: '1', name: 'Necklaces', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400' },
      { id: '2', name: 'Earrings', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400' },
      { id: '3', name: 'Bracelets', image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400' },
      { id: '4', name: 'Rings', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400' },
    ],
    style: 'elegant',
  }),
  createSection('product-grid', { title: 'ICONS', columns: 4, limit: 8 }),
  createSection('jewelry-showcase', {
    title: 'THE ART OF CRYSTAL',
    images: [
      { id: '1', image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=800' },
    ],
  }),
  createSection('product-carousel', { title: 'GIFTS', slidesToShow: 4 }),
  createSection('craftsmanship', {
    title: 'CRAFTSMANSHIP',
    description: 'Over 125 years of precision crystal cutting',
  }),
  createSection('newsletter', { title: 'JOIN OUR WORLD', style: 'elegant' }),
  createSection('footer', {}),
];

const getJewelryMVMTLayout = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'MODERN CLASSICS', subtitle: 'Watches that move you', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=1920' },
    ],
  }),
  createSection('category-grid', {
    title: 'SHOP',
    columns: 3,
    categories: [
      { id: '1', name: 'Watches', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400' },
      { id: '2', name: 'Sunglasses', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400' },
      { id: '3', name: 'Jewelry', image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400' },
    ],
  }),
  createSection('product-grid', { title: 'BESTSELLERS', columns: 4, limit: 8 }),
  createSection('promo-banner', {
    title: 'CUTTING OUT THE MIDDLEMAN',
    subtitle: 'Quality timepieces at a fair price',
  }),
  createSection('testimonials', { title: 'OVER 1.5 MILLION HAPPY CUSTOMERS' }),
  createSection('newsletter', { title: 'GET 10% OFF YOUR FIRST ORDER' }),
  createSection('footer', {}),
];

const getJewelryTiffanyLayout = (): SectionConfig[] => [
  createSection('header', { isSticky: true, style: 'luxury' }),
  createSection('hero-fullscreen', {
    title: 'TIFFANY & LOVE',
    subtitle: 'The new engagement collection',
    backgroundImage: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1920',
    contentAlignment: 'center',
    height: 'full',
  }),
  createSection('category-carousel', {
    title: 'THE WORLD OF TIFFANY',
    categories: [
      { id: '1', name: 'Engagement', image: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=400' },
      { id: '2', name: 'High Jewelry', image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400' },
      { id: '3', name: 'Love & Celebration', image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=400' },
    ],
    style: 'circle',
  }),
  createSection('product-grid', { title: 'ICONS', columns: 4, limit: 8 }),
  createSection('craftsmanship', {
    title: 'SINCE 1837',
    description: 'Crafting dreams into reality',
  }),
  createSection('newsletter', { title: 'RECEIVE TIFFANY NEWS' }),
  createSection('footer', {}),
];

// ============================================
// FOOD THEME LAYOUTS
// ============================================

const getFoodThriveMarketLayout = (): SectionConfig[] => [
  createSection('top-bar', { announcements: ['25-50% OFF RETAIL | FREE SHIPPING ON $49+'] }),
  createSection('header', { isSticky: true, showSearch: true }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'EAT WELL. SAVE BIG.', subtitle: 'Organic groceries at wholesale prices', image: 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=1920' },
    ],
  }),
  createSection('category-carousel', {
    title: 'SHOP BY DIET',
    categories: [
      { id: '1', name: 'Keto', image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=300' },
      { id: '2', name: 'Paleo', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300' },
      { id: '3', name: 'Vegan', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300' },
      { id: '4', name: 'Gluten-Free', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300' },
    ],
    style: 'circle',
  }),
  createSection('product-grid', { title: 'MEMBER FAVORITES', columns: 4, limit: 8 }),
  createSection('promo-banner', {
    title: 'JOIN THRIVE MARKET',
    subtitle: 'Get 30% off your first order + free gift',
    ctaText: 'START FREE TRIAL',
  }),
  createSection('product-carousel', { title: 'NEW ARRIVALS', slidesToShow: 4 }),
  createSection('trust-badges', {
    badges: [
      { icon: 'leaf', text: 'Organic & Non-GMO' },
      { icon: 'heart', text: 'Sustainable Sourcing' },
      { icon: 'shield', text: 'Quality Guaranteed' },
    ],
  }),
  createSection('newsletter', { title: 'HEALTHY LIVING TIPS & RECIPES' }),
  createSection('footer', {}),
];

const getFoodWildMoonLayout = (): SectionConfig[] => [
  createSection('header', { isSticky: true, style: 'minimal' }),
  createSection('hero-fullscreen', {
    title: 'WILD & THE MOON',
    subtitle: 'Plant-based. Organic. Delicious.',
    backgroundImage: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1920',
    contentAlignment: 'center',
    height: 'full',
  }),
  createSection('category-grid', {
    title: '',
    columns: 3,
    categories: [
      { id: '1', name: 'Cold-Pressed Juices', image: 'https://images.unsplash.com/photo-1622597467836-f3e6707d56d2?w=400' },
      { id: '2', name: 'Superfood Bowls', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' },
      { id: '3', name: 'Wellness Shots', image: 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=400' },
    ],
    style: 'minimal',
  }),
  createSection('product-grid', { title: 'OUR MENU', columns: 3, limit: 6 }),
  createSection('recipe-card', {
    title: 'RECIPES',
    recipes: [
      { id: '1', name: 'Green Goddess Bowl', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600', time: '15 min' },
    ],
  }),
  createSection('newsletter', { title: 'JOIN THE TRIBE', style: 'minimal' }),
  createSection('footer', {}),
];

const getFoodFreshLocalLayout = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'FARM TO TABLE', subtitle: 'Fresh, local, delivered', image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=1920' },
    ],
  }),
  createSection('category-grid', {
    title: 'SHOP BY CATEGORY',
    columns: 4,
    categories: [
      { id: '1', name: 'Produce', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300' },
      { id: '2', name: 'Dairy', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=300' },
      { id: '3', name: 'Meat', image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=300' },
      { id: '4', name: 'Bakery', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300' },
    ],
  }),
  createSection('product-grid', { title: 'THIS WEEK\'S BOX', columns: 4, limit: 8 }),
  createSection('trust-badges', {}),
  createSection('newsletter', { title: 'WEEKLY RECIPE INSPIRATION' }),
  createSection('footer', {}),
];

// ============================================
// HOME THEME LAYOUTS
// ============================================

const getHomeWayfairLayout = (): SectionConfig[] => [
  createSection('top-bar', { announcements: ['FREE SHIPPING OVER $35 | OPEN-BOX DEALS UP TO 60% OFF'] }),
  createSection('header', { isSticky: true, showSearch: true }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'OUTDOOR LIVING', subtitle: 'Up to 70% off patio furniture', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920' },
    ],
  }),
  createSection('category-grid', {
    title: 'SHOP BY ROOM',
    columns: 5,
    categories: [
      { id: '1', name: 'Living Room', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300' },
      { id: '2', name: 'Bedroom', image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=300' },
      { id: '3', name: 'Kitchen', image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300' },
      { id: '4', name: 'Bathroom', image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=300' },
      { id: '5', name: 'Outdoor', image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=300' },
    ],
  }),
  createSection('flash-deals', { title: 'DAILY DEALS', showCountdown: true }),
  createSection('product-grid', { title: 'TRENDING NOW', columns: 4, limit: 8, showRating: true }),
  createSection('room-visualizer', {
    title: 'VIEW IN YOUR ROOM',
    description: 'Use AR to see furniture in your space',
  }),
  createSection('product-carousel', { title: 'BESTSELLERS', slidesToShow: 4 }),
  createSection('trust-badges', {}),
  createSection('newsletter', { title: 'STYLE INSPIRATION DELIVERED' }),
  createSection('footer', {}),
];

const getHomeEtsyLayout = (): SectionConfig[] => [
  createSection('header', { isSticky: true, showSearch: true }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'HANDMADE WITH LOVE', subtitle: 'Unique finds from independent makers', image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1920' },
    ],
  }),
  createSection('category-carousel', {
    title: 'POPULAR CATEGORIES',
    categories: [
      { id: '1', name: 'Wall Decor', image: 'https://images.unsplash.com/photo-1513519245088-0e12902e35a6?w=300' },
      { id: '2', name: 'Ceramics', image: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=300' },
      { id: '3', name: 'Textiles', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300' },
      { id: '4', name: 'Candles', image: 'https://images.unsplash.com/photo-1602607625129-9e2c4b664a7f?w=300' },
    ],
    style: 'circle',
  }),
  createSection('product-grid', { title: 'EDITOR\'S PICKS', columns: 4, limit: 8, showSeller: true }),
  createSection('promo-banner', {
    title: 'SUPPORT SMALL BUSINESSES',
    subtitle: 'Every purchase makes a difference',
  }),
  createSection('testimonials', { title: 'HAPPY CUSTOMERS' }),
  createSection('newsletter', { title: 'GET INSPIRED' }),
  createSection('footer', {}),
];

const getHomeCB2Layout = (): SectionConfig[] => [
  createSection('header', { isSticky: true, style: 'minimal' }),
  createSection('hero-fullscreen', {
    title: 'MODERN LIVING',
    subtitle: 'Furniture for how you live now',
    backgroundImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1920',
    contentAlignment: 'center',
    height: 'large',
  }),
  createSection('category-grid', {
    title: '',
    columns: 4,
    categories: [
      { id: '1', name: 'Sofas', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400' },
      { id: '2', name: 'Dining', image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=400' },
      { id: '3', name: 'Bedroom', image: 'https://images.unsplash.com/photo-1617325247661-675ab4b64ae2?w=400' },
      { id: '4', name: 'Outdoor', image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=400' },
    ],
    style: 'minimal',
  }),
  createSection('product-grid', { title: 'NEW ARRIVALS', columns: 3, limit: 6 }),
  createSection('lookbook', {
    title: 'ROOM IDEAS',
    layout: 'masonry',
  }),
  createSection('product-carousel', { title: 'BESTSELLERS', slidesToShow: 4 }),
  createSection('newsletter', { title: 'DESIGN INSPIRATION', style: 'minimal' }),
  createSection('footer', {}),
];

// ============================================
// TOYS THEME LAYOUTS
// ============================================

const getToysMumzworldLayout = (): SectionConfig[] => [
  createSection('top-bar', { announcements: ['FREE DELIVERY ON AED 100+ | EASY RETURNS'] }),
  createSection('header', { isSticky: true, showSearch: true }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'SUMMER FUN', subtitle: 'Outdoor toys & games', image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=1920' },
    ],
  }),
  createSection('category-carousel', {
    title: 'SHOP BY AGE',
    categories: [
      { id: '1', name: '0-12 Months', image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=300' },
      { id: '2', name: '1-3 Years', image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=300' },
      { id: '3', name: '3-5 Years', image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=300' },
      { id: '4', name: '5+ Years', image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=300' },
    ],
    style: 'circle',
  }),
  createSection('product-grid', { title: 'BESTSELLERS', columns: 4, limit: 8 }),
  createSection('age-filter', {
    title: 'FIND THE PERFECT GIFT',
    description: 'Shop by age, interest, or brand',
  }),
  createSection('product-carousel', { title: 'NEW ARRIVALS', slidesToShow: 4 }),
  createSection('trust-badges', {
    badges: [
      { icon: 'shield', text: 'Safety Certified' },
      { icon: 'truck', text: 'Fast Delivery' },
      { icon: 'gift', text: 'Gift Wrapping' },
    ],
  }),
  createSection('newsletter', { title: 'PARENTING TIPS & EXCLUSIVE OFFERS' }),
  createSection('footer', {}),
];

const getToysPrimaryLayout = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('hero-fullscreen', {
    title: 'BRILLIANT BASICS',
    subtitle: 'Classic kids clothing without logos',
    backgroundImage: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=1920',
    contentAlignment: 'center',
  }),
  createSection('category-grid', {
    title: 'SHOP BY COLOR',
    columns: 6,
    categories: [
      { id: '1', name: 'Red', color: '#FF4136', link: '/color/red' },
      { id: '2', name: 'Blue', color: '#0074D9', link: '/color/blue' },
      { id: '3', name: 'Green', color: '#2ECC40', link: '/color/green' },
      { id: '4', name: 'Yellow', color: '#FFDC00', link: '/color/yellow' },
      { id: '5', name: 'Purple', color: '#B10DC9', link: '/color/purple' },
      { id: '6', name: 'Pink', color: '#F012BE', link: '/color/pink' },
    ],
    style: 'swatches',
  }),
  createSection('product-grid', { title: 'NEW ARRIVALS', columns: 4, limit: 8 }),
  createSection('promo-banner', {
    title: 'BUNDLES & SAVE',
    subtitle: 'Get more for less',
    backgroundColor: '#FFD700',
  }),
  createSection('testimonials', { title: 'PARENTS LOVE US' }),
  createSection('newsletter', { title: 'COLORFUL UPDATES' }),
  createSection('footer', {}),
];

const getToysRocketsLayout = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('hero-carousel', {
    slides: [
      { id: '1', title: 'ADVENTURE AWAITS', subtitle: 'Kids fashion made fun', image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=1920' },
    ],
  }),
  createSection('category-grid', {
    title: 'SHOP',
    columns: 3,
    categories: [
      { id: '1', name: 'Boys', image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400' },
      { id: '2', name: 'Girls', image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=400' },
      { id: '3', name: 'Baby', image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=400' },
    ],
  }),
  createSection('product-grid', { title: 'STAFF PICKS', columns: 4, limit: 8 }),
  createSection('gift-guide', {
    title: 'GIFT FINDER',
    description: 'Take the quiz to find the perfect gift',
  }),
  createSection('testimonials', { title: 'FAMILY APPROVED' }),
  createSection('newsletter', { title: 'SUBSCRIBE FOR 15% OFF' }),
  createSection('footer', {}),
];

// ============================================
// MAIN LAYOUT GENERATOR
// ============================================

export const getHomepageSections = (themeId: string): SectionConfig[] => {
  // Exact theme ID matches
  const themeLayouts: Record<string, () => SectionConfig[]> = {
    // Fashion
    'fashion-zara': getFashionZaraLayout,
    'fashion-nike': getFashionNikeLayout,
    'fashion-mytheresa': getFashionMyTheresaLayout,
    // Beauty
    'beauty-sephora': getBeautySephoraLayout,
    'beauty-sweetcare': getBeautySweetCareLayout,
    'beauty-hairstore': getBeautyHairStoreLayout,
    // Electronics
    'electronics-amazon': getElectronicsAmazonLayout,
    'electronics-bh': getElectronicsBHLayout,
    'electronics-newegg': getElectronicsNeweggLayout,
    // Jewelry
    'jewelry-swarovski': getJewelrySwarovskiLayout,
    'jewelry-mvmt': getJewelryMVMTLayout,
    'jewelry-tiffany': getJewelryTiffanyLayout,
    // Food
    'food-thrive-market': getFoodThriveMarketLayout,
    'food-wild-moon': getFoodWildMoonLayout,
    'food-fresh-local': getFoodFreshLocalLayout,
    // Home
    'home-wayfair': getHomeWayfairLayout,
    'home-etsy': getHomeEtsyLayout,
    'home-cb2': getHomeCB2Layout,
    // Toys
    'toys-mumzworld': getToysMumzworldLayout,
    'toys-primary': getToysPrimaryLayout,
    'toys-rockets-awesome': getToysRocketsLayout,
  };

  // Check for exact match
  if (themeLayouts[themeId]) {
    return themeLayouts[themeId]();
  }

  // Fallback: check prefix for category-based defaults
  if (themeId.startsWith('fashion')) return getFashionZaraLayout();
  if (themeId.startsWith('beauty')) return getBeautySephoraLayout();
  if (themeId.startsWith('electronics')) return getElectronicsAmazonLayout();
  if (themeId.startsWith('jewelry')) return getJewelrySwarovskiLayout();
  if (themeId.startsWith('food')) return getFoodThriveMarketLayout();
  if (themeId.startsWith('home')) return getHomeWayfairLayout();
  if (themeId.startsWith('toys')) return getToysMumzworldLayout();

  // Ultimate fallback
  return getFashionZaraLayout();
};

// Default collection page sections
const getCollectionSections = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('product-grid', { columns: 4, showFilters: true, showSort: true }),
  createSection('footer', {}),
];

// Default product page sections
const getProductSections = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('product-carousel', { title: 'You May Also Like', slidesToShow: 4 }),
  createSection('testimonials', { title: 'Reviews', layout: 'list' }),
  createSection('footer', {}),
];

// Default cart page sections
const getCartSections = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('product-carousel', { title: 'You Might Also Like', slidesToShow: 4 }),
  createSection('footer', {}),
];

// Default checkout page sections
const getCheckoutSections = (): SectionConfig[] => [
  createSection('header', { isSticky: false, showSearch: false }),
];

// Default account page sections
const getAccountSections = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('footer', {}),
];

// Create default layouts for a theme
export const createDefaultLayouts = (themeId: string): {
  homepage: PageLayout;
  collection: PageLayout;
  product: PageLayout;
  cart: PageLayout;
  checkout: PageLayout;
  account: PageLayout;
} => ({
  homepage: { sections: getHomepageSections(themeId) },
  collection: { sections: getCollectionSections() },
  product: { sections: getProductSections() },
  cart: { sections: getCartSections() },
  checkout: { sections: getCheckoutSections() },
  account: { sections: getAccountSections() },
});

// Merge tokens (for custom overrides)
export const mergeTokens = <T extends Record<string, unknown>>(
  base: T,
  custom: Partial<T>
): T => {
  const result = { ...base };
  for (const key in custom) {
    if (custom[key] !== undefined) {
      if (
        typeof base[key] === 'object' &&
        base[key] !== null &&
        !Array.isArray(base[key])
      ) {
        result[key] = mergeTokens(
          base[key] as Record<string, unknown>,
          custom[key] as Record<string, unknown>
        ) as T[Extract<keyof T, string>];
      } else {
        result[key] = custom[key] as T[Extract<keyof T, string>];
      }
    }
  }
  return result;
};
