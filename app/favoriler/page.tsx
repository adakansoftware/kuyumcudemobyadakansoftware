import { pageMetadata } from '@/lib/seo'
import { FavoritesPage } from '@/components/product-detail'
export const metadata = {
  ...pageMetadata(
    'Favorilerim',
    'İnci Kuyumculuk koleksiyonlarından favorilerinize eklediğiniz parçaları bir arada inceleyin.',
  ),
  robots: { index: false, follow: true },
}
export default function Page() { return <FavoritesPage /> }
