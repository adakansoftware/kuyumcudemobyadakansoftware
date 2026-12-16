import { storeName } from '@/lib/catalog'
import { FavoritesPage } from '@/components/product-detail'
export const metadata = {
  title: `Favorilerim | ${storeName}`,
  description: 'İnci Kuyumculuk koleksiyonlarından favorilerinize eklediğiniz parçaları bir arada inceleyin.',
  robots: { index: false, follow: true },
}
export default function Page() { return <FavoritesPage /> }
