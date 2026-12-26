export type Product = {
  id: string
  slug: string
  name: string
  category: string
  categoryLabel: string
  collection: string
  material: string
  color: 'Sarı Altın' | 'Beyaz Altın' | 'Rose Altın'
  stone: string
  carat: string
  description: string
  image: string
  reference: string
  sizes: readonly string[]
} & (
  | { illustrative?: false; purity: '14 Ayar' | '18 Ayar' | '22 Ayar'; weight: string }
  | { illustrative: true; purity?: never; weight?: never }
)

// Preserve the original Unsplash photo IDs and the exact width used by each gallery.
const photo = (id: string, width = 1000) => `/catalog/${id}-${width}.avif`
const necklaceImage = '/vitrin/sade-altin-zincir.webp'

export const illustrativeModelLabel = 'Temsili model'

const goldPreview = {
  illustrative: true,
  collection: 'Vitrin',
  material: 'Altın',
  color: 'Sarı Altın',
  stone: 'Taşsız',
  carat: '—',
  sizes: [],
} as const

export const products: Product[] = [
  { ...goldPreview, id: 'VT-001', reference: 'VT-KL-01', category: 'kolye', categoryLabel: 'Kolye', slug: 'sade-altin-zincir-kolye', name: 'Sade Altın Zincir Kolye', description: 'Birbirine geçen yassı halkalarla tasarlanmış, uçsuz ve taşsız zincir örneği.', image: necklaceImage },
  { id: 'NR-002', slug: 'sonsuzluk-yuzugu', name: 'Sonsuzluk Yüzüğü', category: 'yuzuk', categoryLabel: 'Yüzük', collection: 'Sonsuz', material: 'Pırlanta, altın', purity: '18 Ayar', color: 'Beyaz Altın', stone: 'Doğal pırlanta', carat: '0,32 ct', weight: '3,2 g', description: 'Birbirine akışla bağlanan taşları ve ince formuyla her gün taşımak için tasarlandı.', image: '/catalog-diamond-ring.png', reference: 'NR-YZ-1802', sizes: ['48', '50', '52', '54', '56', '58'] },
  { id: 'NR-003', slug: 'inci-cizgisi-kupe', name: 'İnci Çizgisi Küpe', category: 'kupe', categoryLabel: 'Küpe', collection: 'İnci', material: 'Tatlı su incisi, altın', purity: '14 Ayar', color: 'Sarı Altın', stone: 'Tatlı su incisi', carat: '—', weight: '4,1 g', description: 'Doğal incinin yumuşak parlaklığını çağdaş bir çizgiyle buluşturan hafif küpeler.', image: '/catalog-pearl-earrings.png', reference: 'NR-KP-1403', sizes: [] },
  { id: 'NR-004', slug: 'lale-bilezik', name: 'Lale Bilezik', category: 'bilezik', categoryLabel: 'Bilezik', collection: 'İstanbul', material: 'Altın', purity: '22 Ayar', color: 'Sarı Altın', stone: 'Taşsız', carat: '—', weight: '12,6 g', description: 'İstanbul’un zarif siluetinden ilham alan, elde şekillendirilmiş klasik bilezik.', image: '/catalog-gold-bangle.png', reference: 'NR-BZ-2204', sizes: ['16', '17', '18', '19', '20'] },
  { id: 'NR-005', slug: 'gece-yildizi-tektas', name: 'Gece Yıldızı Tektaş', category: 'yuzuk', categoryLabel: 'Tektaş', collection: 'Sonsuz', material: 'Pırlanta, altın', purity: '18 Ayar', color: 'Beyaz Altın', stone: 'Doğal pırlanta', carat: '0,50 ct', weight: '3,6 g', description: 'Tek bir pırlantanın etrafında kurulan sade ve zamansız bir ışık.', image: photo('photo-1605100804763-247f67b3557e', 1100), reference: 'NR-TK-1805', sizes: ['48', '50', '52', '54', '56', '58'] },
  { id: 'NR-006', slug: 'deniz-yolu-bileklik', name: 'Deniz Yolu Bileklik', category: 'bileklik', categoryLabel: 'Bileklik', collection: 'İz', material: 'Altın', purity: '14 Ayar', color: 'Rose Altın', stone: 'Taşsız', carat: '—', weight: '2,9 g', description: 'Bilekte hafifçe hareket eden ince bağlantılarıyla yalın bir günlük eşlikçi.', image: '/catalog-gold-bracelet.png', reference: 'NR-BL-1406', sizes: [] },
  { id: 'NR-007', slug: 'bahar-bes-tas', name: 'Bahar Beştaş', category: 'yuzuk', categoryLabel: 'Beştaş', collection: 'Sonsuz', material: 'Pırlanta, altın', purity: '18 Ayar', color: 'Sarı Altın', stone: 'Doğal pırlanta', carat: '0,40 ct', weight: '3,4 g', description: 'Beş taşın ritmik ışıltısı, ince bir altın gövde üzerinde dengelenir.', image: '/jewelry-collection.png', reference: 'NR-BT-1807', sizes: ['48', '50', '52', '54', '56'] },
  { ...goldPreview, id: 'VT-002', reference: 'VT-KL-02', category: 'kolye', categoryLabel: 'Kolye', slug: 'ince-burgu-altin-kolye', name: 'İnce Burgu Altın Kolye', description: 'İnce burgu dokusuyla öne çıkan, uçsuz altın zincir örneği.', image: '/catalog/ince-burgu-altin-kolye.webp' },
  { id: 'NR-009', slug: 'inci-damla-kupe', name: 'İnci Damla Küpe', category: 'kupe', categoryLabel: 'Küpe', collection: 'İnci', material: 'İnci, altın', purity: '14 Ayar', color: 'Rose Altın', stone: 'Tatlı su incisi', carat: '—', weight: '3,8 g', description: 'Hareketle birlikte ışıldayan damla formu ve doğal incinin kendine özgü dokusu.', image: '/catalog/inci-damla-kupe.webp', reference: 'NR-KP-1409', sizes: [] },
  { id: 'NR-010', slug: 'cember-kelepce', name: 'Çember Kelepçe', category: 'kelepce', categoryLabel: 'Kelepçe', collection: 'İz', material: 'Altın', purity: '18 Ayar', color: 'Sarı Altın', stone: 'Taşsız', carat: '—', weight: '11,2 g', description: 'Temiz bir dairesel form, tek başına ya da birlikte kullanım için tasarlandı.', image: '/catalog-gold-bangle.png', reference: 'NR-KC-1810', sizes: ['S', 'M', 'L'] },
  { id: 'NR-011', slug: 'birlik-alyans', name: 'Birlik Alyans', category: 'alyans', categoryLabel: 'Alyans', collection: 'Bir Ömür', material: 'Altın', purity: '14 Ayar', color: 'Sarı Altın', stone: 'Taşsız', carat: '—', weight: '4,5 g', description: 'Elde yumuşatılmış kenarlarıyla, birlikte geçirilen zaman gibi kişisel.', image: '/jewelry-wedding.png', reference: 'NR-AY-1411', sizes: ['48', '50', '52', '54', '56', '58', '60'] },
  { id: 'NR-012', slug: 'kuzey-yildizi-yuzuk', name: 'Kuzey Yıldızı Yüzük', category: 'yuzuk', categoryLabel: 'Yüzük', collection: 'Işık', material: 'Pırlanta, altın', purity: '18 Ayar', color: 'Beyaz Altın', stone: 'Doğal pırlanta', carat: '0,22 ct', weight: '2,8 g', description: 'Dört yönlü taş yerleşimiyle gökyüzünden küçük bir iz taşıyan narin yüzük.', image: photo('photo-1605100804763-247f67b3557e', 1200), reference: 'NR-YZ-1812', sizes: ['48', '50', '52', '54', '56'] },
  { id: 'NR-013', slug: 'sedef-yaprak-bros', name: 'Sedef Yaprak Broş', category: 'aksesuar', categoryLabel: 'Broş', collection: 'İnci', material: 'Sedef, altın', purity: '14 Ayar', color: 'Sarı Altın', stone: 'Sedef', carat: '—', weight: '5,2 g', description: 'Yaprak damarlarını anımsatan ince işçilik, doğal sedefin sakin tonlarıyla buluşur.', image: '/catalog/sedef-yaprak-bros.webp', reference: 'NR-BR-1413', sizes: [] },
  { id: 'NR-014', slug: 'ikili-halka-kupe', name: 'İkili Halka Küpe', category: 'kupe', categoryLabel: 'Küpe', collection: 'İz', material: 'Altın', purity: '14 Ayar', color: 'Sarı Altın', stone: 'Taşsız', carat: '—', weight: '3,6 g', description: 'İç içe geçen iki halkanın yalın hareketiyle günün her saatine uyum sağlar.', image: '/catalog/ikili-halka-kupe.webp', reference: 'NR-KP-1414', sizes: [] },
  { id: 'NR-015', slug: 'inci-yolu-bileklik', name: 'İnci Yolu Bileklik', category: 'bileklik', categoryLabel: 'Bileklik', collection: 'İnci', material: 'İnci, altın', purity: '14 Ayar', color: 'Rose Altın', stone: 'Tatlı su incisi', carat: '—', weight: '5,1 g', description: 'İnci ve altın halkaların dengeli birlikteliğiyle bilekte ince bir iz bırakır.', image: '/catalog/inci-yolu-bileklik.webp', reference: 'NR-BL-1415', sizes: [] },
  { id: 'NR-016', slug: 'miras-bilezik', name: 'Miras Bilezik', category: 'bilezik', categoryLabel: 'Bilezik', collection: 'İstanbul', material: 'Altın', purity: '22 Ayar', color: 'Sarı Altın', stone: 'Taşsız', carat: '—', weight: '15,4 g', description: 'Geleneksel bilezik formuna hafif dokulu bir yüzey ve sade bir kapanış yorumu.', image: '/catalog/miras-bilezik.webp', reference: 'NR-BZ-2216', sizes: ['16', '17', '18', '19', '20'] },
  { ...goldPreview, id: 'VT-003', reference: 'VT-KL-03', category: 'kolye', categoryLabel: 'Kolye', slug: 'oval-uclu-altin-kolye', name: 'Oval Uçlu Altın Kolye', description: 'İnce zincir üzerinde küçük, taşsız ve düz yüzeyli oval kolye ucu.', image: '/catalog/oval-uclu-altin-kolye.webp' },
  { id: 'NR-018', slug: 'yumusak-cizgi-alyans', name: 'Yumuşak Çizgi Alyans', category: 'alyans', categoryLabel: 'Alyans', collection: 'Bir Ömür', material: 'Altın', purity: '18 Ayar', color: 'Beyaz Altın', stone: 'Taşsız', carat: '—', weight: '5,0 g', description: 'Işığı yüzeyinde ince bir çizgi gibi taşıyan, konforlu ve yalın alyans.', image: '/jewelry-wedding.png', reference: 'NR-AY-1818', sizes: ['48', '50', '52', '54', '56', '58', '60'] },
  { id: 'NR-019', slug: 'ince-dal-yuzuk', name: 'İnce Dal Yüzük', category: 'yuzuk', categoryLabel: 'Yüzük', collection: 'İstanbul', material: 'Altın', purity: '14 Ayar', color: 'Rose Altın', stone: 'Taşsız', carat: '—', weight: '2,2 g', description: 'Doğadan esinlenen hafifçe kıvrımlı formuyla tek başına ya da katmanlı kullanıma uygun.', image: '/catalog/ince-dal-yuzuk.webp', reference: 'NR-YZ-1419', sizes: ['48', '50', '52', '54', '56'] },
  { ...goldPreview, id: 'VT-005', reference: 'VT-KP-01', category: 'kupe', categoryLabel: 'Küpe', slug: 'ince-altin-halka-kupe', name: 'İnce Altın Halka Küpe', description: 'İnce, düz ve taşsız sarı altın halka küpe örneği.', image: '/catalog/ince-altin-halka-kupe.webp' },
  { id: 'NR-021', slug: 'akiskan-altin-bilezik', name: 'Akışkan Altın Bilezik', category: 'bilezik', categoryLabel: 'Bilezik', collection: 'İz', material: 'Altın', purity: '22 Ayar', color: 'Sarı Altın', stone: 'Taşsız', carat: '—', weight: '10,8 g', description: 'Parlak yüzeyi ve dengeli ağırlığıyla geleneksel formun çağdaş bir yorumu.', image: '/catalog-gold-bangle.png', reference: 'NR-BZ-2221', sizes: ['16', '17', '18', '19'] },
  { ...goldPreview, id: 'VT-004', reference: 'VT-KL-04', category: 'kolye', categoryLabel: 'Kolye', slug: 'oval-halkali-altin-kolye', name: 'Oval Halkalı Altın Kolye', description: 'Belirgin oval halkalarıyla sade, taşsız bir zincir örneği.', image: '/catalog/oval-halkali-altin-kolye.webp' },
  { id: 'NR-023', slug: 'bir-omur-alyans-seti', name: 'Bir Ömür Alyans Seti', category: 'alyans', categoryLabel: 'Alyans', collection: 'Bir Ömür', material: 'Altın', purity: '14 Ayar', color: 'Sarı Altın', stone: 'Taşsız', carat: '—', weight: '8,4 g / çift', description: 'Birlikte tasarlanan iki form; her biri kişisel, birlikte bir bütündür.', image: '/jewelry-wedding.png', reference: 'NR-AY-1423', sizes: ['48', '50', '52', '54', '56', '58', '60'] },
  { id: 'NR-024', slug: 'geometrik-kupeler', name: 'Geometrik Küpeler', category: 'kupe', categoryLabel: 'Küpe', collection: 'İstanbul', material: 'Altın', purity: '14 Ayar', color: 'Sarı Altın', stone: 'Taşsız', carat: '—', weight: '3,3 g', description: 'Şehrin mimari çizgilerinden ilham alan küçük geometrik formlar.', image: '/catalog/geometrik-kupeler.webp', reference: 'NR-KP-1424', sizes: [] },
  {
    ...goldPreview,
    id: 'VT-006',
    reference: 'VT-BL-01',
    category: 'bileklik',
    categoryLabel: 'Bileklik',
    collection: 'Van Esintisi',
    slug: 'van-kilimi-altin-bileklik',
    name: 'Van Kilimi Altın Bileklik',
    description: 'Van kilimlerinin basamaklı çizgilerinden esinlenen baklava motifli plaka, ince altın zincirle birleşiyor.',
    image: '/catalog/van-kilimi-altin-bileklik.webp',
  },
  {
    ...goldPreview,
    id: 'VT-007',
    reference: 'VT-BZ-01',
    category: 'bilezik',
    categoryLabel: 'Bilezik',
    collection: 'Van Esintisi',
    slug: 'van-golu-dalga-altin-bilezik',
    name: 'Van Gölü Dalga Altın Bilezik',
    description: 'Van Gölü’nün su yüzeyinden esinlenen hafif dalgalar, ince altın bileziğin ön yüzünü biçimlendiriyor.',
    image: '/catalog/van-golu-dalga-altin-bilezik.webp',
  },
  {
    ...goldPreview,
    id: 'VT-008',
    reference: 'VT-KP-02',
    category: 'kupe',
    categoryLabel: 'Küpe',
    collection: 'Van Esintisi',
    slug: 'akdamar-yaprak-altin-kupe',
    name: 'Akdamar Yaprak Altın Küpe',
    description: 'Akdamar Adası’ndaki bitkisel kabartmalardan esinlenen küçük asma yaprakları, ince damar çizgileriyle işlenmiş.',
    image: '/catalog/akdamar-yaprak-altin-kupe.webp',
  },
  {
    ...goldPreview,
    id: 'VT-012',
    reference: 'VT-BZ-02',
    category: 'bilezik',
    categoryLabel: 'Bilezik',
    slug: 'cift-burgulu-altin-bilezik',
    name: 'Çift Burgulu Altın Bilezik',
    description: 'Birbirine dolanan iki altın şeridin oluşturduğu, yuvarlak hatlı burma bilezik.',
    image: '/catalog/cift-burgulu-altin-bilezik.webp',
  },
  {
    ...goldPreview,
    id: 'VT-013',
    reference: 'VT-BL-02',
    category: 'bileklik',
    categoryLabel: 'Bileklik',
    slug: 'hasir-dokulu-altin-bileklik',
    name: 'Hasır Dokulu Altın Bileklik',
    description: 'Sık örülmüş altın halkaların oluşturduğu, yassı ve esnek hasır bileklik.',
    image: '/catalog/hasir-dokulu-altin-bileklik.webp',
  },
  {
    ...goldPreview,
    id: 'VT-014',
    reference: 'VT-AY-01',
    category: 'alyans',
    categoryLabel: 'Alyans',
    slug: 'bombeli-altin-alyans',
    name: 'Bombeli Altın Alyans',
    description: 'Parlak yüzeyi ve dışa doğru hafif bombesiyle sade, taşsız altın alyans.',
    image: '/catalog/bombeli-altin-alyans.webp',
  },
]

function normalizeSearch(value: string) {
  return value.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR')
}

const searchIndex = products.map(product => ({
  product,
  text: normalizeSearch([product.name, product.categoryLabel, product.material, product.collection, product.reference].join(' ')),
}))

export function searchProducts(query: string) {
  const term = normalizeSearch(query)
  if (!term) return []
  return searchIndex.filter(({ text }) => text.includes(term)).slice(0, 5).map(({ product }) => product)
}

export function collectionProducts(slug?: string) {
  const category = slug === 'altin' ? undefined : slug === 'pirlanta' ? 'yuzuk' : slug
  return products.filter(product =>
    (!category || product.category === category) && (slug !== 'pirlanta' || product.stone === 'Doğal pırlanta'),
  )
}

export const categoryLabels: Record<string, string> = {
  yuzuk: 'Yüzük', kolye: 'Kolye', kupe: 'Küpe', bileklik: 'Bileklik', bilezik: 'Bilezik', kelepce: 'Kelepçe', alyans: 'Alyans', aksesuar: 'Diğer parçalar',
}

export const homeImage = '/vitrin/hasir-yatay.webp'
export const craftsmanshipImage = '/vitrin/altin-kalem-isi.webp'
export const weddingImage = '/jewelry-wedding.png'

export const articles = [
  { slug: 'pirlanta-secim-rehberi', title: 'Pırlanta yüzük seçerken nelere bakmalı?', category: 'TAŞLARIN DİLİ', excerpt: 'Kesim, renk, berraklık ve karat… Pırlanta yüzük seçerken nelere bakabileceğinizi keşfedin.', image: photo('photo-1605100804763-247f67b3557e'), body: ['Pırlanta yüzük seçimi, teknik özelliklerin ötesinde kişisel bir hisle başlar. Taşın ışığı nasıl yansıttığı ve günlük hayatınıza nasıl eşlik edeceği en az sertifikası kadar önemlidir.', 'Dört temel unsur kesim, renk, berraklık ve karattır. Kesim, taşın ışığı geri yansıtma biçimini belirler. Renk ve berraklıkta farklılıklar büyüteç altında daha belirgin olabilir; taşı doğal ışıkta incelemek faydalıdır.', 'Bütçeyi tek bir özelliğe ayırmak yerine, bu unsurlar arasında sizin için anlamlı olan dengeyi bulun. İnci Kuyumculuk’ta taşları yan yana inceleyerek karar verebilirsiniz.'] },
  { slug: 'altin-ayarlarinin-farki', title: 'Altın ayarları arasındaki farklar', category: 'ALTININ İZİ', excerpt: '14, 18 ve 22 ayar altının yapısı, tonu ve kullanım özellikleri üzerine.', image: craftsmanshipImage, body: ['Ayar, altının alaşımındaki saf altın oranını anlatır. 24 ayar saf altındır; mücevherlerde dayanım ve renk dengesi için farklı metallerle alaşım yapılır.', '14 ayar altın gündelik kullanıma uygun dayanıklılığıyla öne çıkar. 18 ayar, renk ve dayanım arasında dengeli bir seçimdir. 22 ayar daha yüksek altın oranı ve sıcak sarı tonuyla geleneksel bileziklerde sık görülür.', 'Seçiminiz parçanın biçimine, kullanım sıklığına ve kişisel tercihinize bağlıdır. Renk farklarını butiğimizde birlikte değerlendirebilirsiniz.'] },
  { slug: 'yuzuk-olcusu-nasil-alinir', title: 'Yüzük ölçüsü nasıl belirlenir?', category: 'KÜÇÜK REHBER', excerpt: 'Size iyi oturan bir yüzük için ölçüm ve doğru zamanı seçme ipuçları.', image: photo('photo-1605100804763-247f67b3557e', 1100), body: ['Yüzük ölçüsü gün içinde ve hava sıcaklığına göre küçük farklılıklar gösterebilir. Ölçümü günün sonunda, elleriniz normal sıcaklıktayken yapın.', 'En sağlıklı yöntem, parmağınıza iyi oturan bir yüzüğü kuyumcuda ölçtürmektir. Yüzük eklem üzerinden rahatça geçmeli ve parmakta dönmeden durmalıdır.', 'Ölçünüzden emin değilseniz, online ölçüm araçları yerine butiğimizden destek alın. Tasarımın genişliği de hissedilen uyumu etkileyebilir.'] },
  { slug: 'mucevher-bakim-rehberi', title: 'Mücevherinizin ışıltısını koruyun', category: 'ÖZENLE BAKIM', excerpt: 'Günlük kullanım, saklama ve nazik temizlik için küçük alışkanlıklar.', image: necklaceImage, body: ['Mücevherlerinizi parfüm, krem ve temizlik ürünleriyle doğrudan temas etmeden takmanız yüzeylerinin daha uzun süre temiz kalmasına yardımcı olur.', 'Parçalarınızı ayrı, yumuşak keselerde saklayın. Zincirleri kapalı tutmak dolaşmayı, taşlı parçaları ayrı bölmelerde tutmak çizilmeyi azaltır.', 'Evde nazikçe temizlemek için ılık su, az miktarda nötr sabun ve yumuşak bir bez yeterlidir. İnci ve hassas taşlarda kimyasal temizleyicilerden kaçının; gerekiyorsa profesyonel bakım isteyin.'] },
  { slug: 'alyans-secimi', title: 'Alyans seçerken birlikte düşünün', category: 'BİR ÖMÜRLÜK', excerpt: 'Günlük rahatlık, ölçü ve kişisel anlam arasında size ait bir denge.', image: '/jewelry-wedding.png', body: ['Alyansınızı seçerken yalnızca görünüşünü değil, gün içindeki kullanımını da düşünün. Kenar formu, genişlik ve yüzey dokusu parmağınızdaki hissi değiştirir.', 'Aynı tasarımı seçmek zorunda değilsiniz. Birbirini tamamlayan farklı formlar da birlikte bir hikâye anlatabilir.', 'Ölçü ve yüzey seçeneklerini butiğimizde yan yana karşılaştırabilirsiniz.'] },
]

// Collection covers are editorial images, independent of individual product photos.
const collectionImages: Record<string, string> = {
  bileklik: '/vitrin/altin-bileklik.webp',
  bilezik: '/vitrin/burma-bilezik.webp',
  yuzuk: '/vitrin/telkari-yuzuk.webp',
  kolye: necklaceImage,
  kupe: '/vitrin/halka-kupe.webp',
  alyans: '/vitrin/altin-alyans.webp',
  altin: '/vitrin/burma-bilezik.webp',
  kelepce: '/catalog-gold-bracelet.png',
  aksesuar: craftsmanshipImage,
  pirlanta: '/catalog-diamond-ring.png',
}

export function collectionImage(slug?: string) {
  return (slug && collectionImages[slug]) || collectionImages.bilezik
}

export const homeCollections = [
  { slug: 'bileklik', name: 'Bileklik', note: 'Bileğinizde bir dokunuş', className: 'collection-tall' },
  { slug: 'bilezik', name: 'Altın Bilezik', note: 'Her güne eşlik eden', className: 'collection-wide' },
  { slug: 'yuzuk', name: 'Yüzük', note: 'Kendine ait bir iz', className: '' },
  { slug: 'kolye', name: 'Kolye', note: 'Yakınınızda taşıyın', className: '' },
  { slug: 'kupe', name: 'Küpe', note: 'Işıltının ince dokunuşu', className: '' },
  { slug: 'alyans', name: 'Alyans', note: 'Bir ömür yan yana', className: 'collection-last' },
]

export const storeName = 'İnci Kuyumculuk'
export const streetAddress = 'Kazımkarabekir Blv. No:15/A'
export const district = 'İpekyolu'
export const city = 'Van'
export const storeAddress = `${streetAddress}, ${district}, ${city}, Türkiye`
export const directionsUrl = 'https://maps.app.goo.gl/XMHqc4wnosTjipW1A'

export const corporatePages: Record<string, { title: string; eyebrow: string; intro: string; sections: { heading: string; body: string }[]; image: string }> = {
  hakkimizda: { title: 'İnci’nin dünyası', eyebrow: 'HAKKIMIZDA', intro: 'Mücevheri, bir anın ve kişisel bir hikâyenin taşıyıcısı olarak görüyoruz.', image: '/vitrin/hasir-gerdanlik.webp', sections: [{ heading: 'Özenle seçilmiş detaylar', body: 'Her tasarımda malzemeye saygı, dengeli oranlar ve uzun süre taşınabilecek bir sadelik arıyoruz. Her parçanın yolculuğunu tasarımdan son dokunuşa kadar dikkatle takip ediyoruz.' }, { heading: 'Sizin hikâyenize yer açmak', body: 'Kimi zaman küçük bir hediye, kimi zaman birlikte verilen bir söz… İnci’de parçaların anlamı, onları seçen kişinin hikâyesiyle tamamlanır.' }] },
  'iscilik-ve-tasarim': { title: 'Elde şekillenen zarafet', eyebrow: 'İŞÇİLİK VE TASARIM', intro: 'Bir tasarımın inceliği, her dokunuşta gösterilen özenle ortaya çıkar.', image: craftsmanshipImage, sections: [{ heading: 'Malzemeye duyulan saygı', body: 'Altının tonu, taşın kesimi ve yüzeyin hissi bir araya gelerek her parçanın karakterini oluşturur. Tasarım sürecinde her detay, parçanın bütünüyle uyum içinde değerlendirilir.' }, { heading: 'Küçük dokunuşlar', body: 'Kenarların yumuşaklığı, taşların yerleşimi ve parçanın gündelik hayattaki dengesi; tasarımın görünmeyen ama hissedilen tarafıdır.' }] },
  butik: { title: 'İpekyolu’nda buluşalım', eyebrow: 'BUTİĞİMİZ', intro: 'Parçaları yakından görmek, dokunmak ve birlikte değerlendirmek için sizi bekliyoruz.', image: '/jewelry-boutique.png', sections: [{ heading: 'Ziyaret bilgileri', body: `${storeName} · ${storeAddress}. Haritadan yol tarifi alabilirsiniz.` }, { heading: 'Yakından inceleyin', body: 'Altının tonunu ve taşların ışığı nasıl yansıttığını görmek için beğendiğiniz parçaları mağazamızda yan yana inceleyebilirsiniz.' }] },
  iletisim: { title: 'Size nasıl yardımcı olabiliriz?', eyebrow: 'İLETİŞİM', intro: 'Ürünler, ölçüler veya butiğimizi ziyaret hakkında bizimle konuşun.', image: '/jewelry-boutique.png', sections: [{ heading: 'Mağaza adresi', body: `${storeName} mağazası · ${storeAddress}` }, { heading: 'Ziyaretinizden önce', body: 'Beğendiğiniz parça için ürün sayfasındaki referans numarasını not edin.' }] },
  'bakim-rehberi': { title: 'Işıltısına özen gösterin', eyebrow: 'MÜCEVHER BAKIM REHBERİ', intro: 'Küçük bakım alışkanlıkları, sevdiğiniz parçaların güzelliğini korumaya yardımcı olur.', image: collectionImage('kupe'), sections: [{ heading: 'Günlük kullanım', body: 'Parfüm ve kozmetik ürünlerinden sonra mücevherinizi takın. Spor, temizlik ve yüzme sırasında parçalarınızı çıkarmak yüzeylerini korur.' }, { heading: 'Saklama ve temizlik', body: 'Parçaları ayrı yumuşak keselerde saklayın. Altın için ılık su ve nötr sabun kullanabilirsiniz. İnci ve hassas taşları kimyasallardan uzak tutun.' }] },
  sss: { title: 'Sıkça sorulan sorular', eyebrow: 'MERAK ETTİKLERİNİZ', intro: 'Koleksiyonlarımız ve ziyaretiniz hakkında sık karşılaştığımız sorular.', image: '/jewelry-boutique.png', sections: [{ heading: 'Ürünlerin materyal bilgilerini nasıl öğrenebilirim?', body: 'Her ürün sayfasında ayar, altın rengi ve taş bilgilerini bulabilirsiniz. Ek bilgi için ürün referans numarasıyla bize ulaşabilirsiniz.' }, { heading: 'Yüzük ölçümü nasıl öğrenebilirim?', body: 'Size iyi oturan bir yüzüğü butiğimizde ölçtürebilir veya bir danışmanımızdan destek alabilirsiniz.' }, { heading: 'Van’daki mağazanıza nasıl ulaşabilirim?', body: `Mağaza adresimiz ${storeAddress}. İletişim sayfasından yol tarifi alabilirsiniz.` }, { heading: 'Mücevher bakımı için ne yapmalıyım?', body: 'Parçalarınızı ayrı saklayın, kozmetik ve kimyasallardan koruyun. İnci gibi hassas taşlarda profesyonel bakım tercih edin.' }] },
}
