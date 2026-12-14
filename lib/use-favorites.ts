'use client'

import { useSyncExternalStore } from 'react'
import { products } from './catalog'
import { createFavoritesStore } from './storage'

const { subscribe, getSnapshot, toggleFavorite, removeFavorite } = createFavoritesStore(
  products.map(({ id }) => id),
)
const empty: string[] = []
const getServerSnapshot = () => empty

export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return { favorites, toggleFavorite, removeFavorite }
}
