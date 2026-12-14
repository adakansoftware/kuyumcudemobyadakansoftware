'use client'

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, Heart, Menu, Search, X } from 'lucide-react'
import { products } from '@/lib/catalog'
import { useFavorites } from '@/lib/use-favorites'
import { useDialog } from '@/lib/use-dialog'
import { maxSearchLength, readStringList, writeStringList } from '@/lib/storage'

const categories = [
  { label: 'Yüzük', href: '/koleksiyonlar/yuzuk' }, { label: 'Kolye', href: '/koleksiyonlar/kolye' }, { label: 'Küpe', href: '/koleksiyonlar/kupe' },
  { label: 'Bileklik', href: '/koleksiyonlar/bileklik' }, { label: 'Bilezik', href: '/koleksiyonlar/bilezik' }, { label: 'Kelepçe', href: '/koleksiyonlar/kelepce' },
  { label: 'Tektaş', href: '/koleksiyonlar/yuzuk' }, { label: 'Beştaş', href: '/koleksiyonlar/yuzuk' }, { label: 'Alyans', href: '/koleksiyonlar/alyans' },
  { label: 'Setler', href: '/koleksiyonlar' }, { label: 'Yeni koleksiyonlar', href: '/koleksiyonlar' },
]
const navGroups = [
  { label: 'Koleksiyonlar', href: '/koleksiyonlar', image: '/jewelry-collection.png', note: 'Tüm koleksiyonlar' },
  { label: 'Altın', href: '/koleksiyonlar/altin', image: '/catalog-gold-bangle.png', note: 'Altının sıcak tonu' },
  { label: 'Pırlanta', href: '/koleksiyonlar/pirlanta', image: '/jewelry-hero.png', note: 'Işığın izinde' },
  { label: 'Alyans', href: '/koleksiyonlar/alyans', image: '/jewelry-wedding.png', note: 'Bir ömür yan yana' },
]
const goldRows = [
  ['Gram Altın', '2.845,20 ₺', '2.910,40 ₺', '+0,42%'], ['Çeyrek Altın', '4.638,00 ₺', '4.782,00 ₺', '+0,31%'], ['Yarım Altın', '9.276,00 ₺', '9.564,00 ₺', '+0,31%'], ['Tam Altın', '18.552,00 ₺', '19.128,00 ₺', '+0,31%'], ['Cumhuriyet Altını', '19.120,00 ₺', '19.445,00 ₺', '+0,28%'], ['22 Ayar Bilezik', '2.610,00 ₺', '2.790,00 ₺', '+0,36%'],
]
const recentKey = 'narin-recent-searches'

export function SiteHeader() {
  const [activeMenu, setActiveMenu] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [goldOpen, setGoldOpen] = useState(false)
  const { favorites: favoriteIds, removeFavorite } = useFavorites()
  const favoritesCount = favoriteIds.length
  const [favoritesOpen, setFavoritesOpen] = useState(false)
  const [recent, setRecent] = useState<string[]>([])

  const mobileRef = useDialog<HTMLDivElement>(menuOpen, () => setMenuOpen(false))
  const searchRef = useDialog<HTMLDivElement>(searchOpen, () => setSearchOpen(false))
  const favoritesRef = useDialog<HTMLElement>(favoritesOpen, () => setFavoritesOpen(false))
  const menuRef = useRef<HTMLDivElement>(null)

  function openSearch() {
    setRecent(readStringList(recentKey).slice(0, 4))
    setSearchOpen(true)
    setActiveMenu(null)
  }

  useEffect(() => {
    if (!activeMenu) return
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest('.nav-menu-trigger, .mega-menu')) {
        setActiveMenu(null)
      }
    }
    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [activeMenu])

  useEffect(() => {
    // A hidden mobile drawer must never leave the desktop page inert.
    const mobile = window.matchMedia('(max-width: 760px)')
    const resetNavigation = () => {
      setMenuOpen(false)
      setActiveMenu(null)
    }
    mobile.addEventListener('change', resetNavigation)
    return () => mobile.removeEventListener('change', resetNavigation)
  }, [])

  const results = useMemo(() => {
    const term = query.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr')
    if (!term) return []
    return products.filter((product) =>
      [product.name, product.categoryLabel, product.material, product.collection, product.reference]
        .join(' ').toLocaleLowerCase('tr').includes(term),
    ).slice(0, 5)
  }, [query])

  const setSearch = (value: string) => {
    setQuery(value)
    const term = value.trim()
    if (!term) return
    const updated = [term, ...readStringList(recentKey).filter((item) => item !== term)].slice(0, 4)
    setRecent(updated)
    writeStringList(recentKey, updated)
  }
  const closeOverlays = () => { setSearchOpen(false); setMenuOpen(false); setFavoritesOpen(false); setActiveMenu(null) }

  function handleNavigationKey(event: KeyboardEvent<HTMLElement>) {
    const panel = menuRef.current
    const target = event.target as HTMLElement
    const trigger = event.currentTarget.querySelector<HTMLButtonElement>('.nav-menu-trigger[aria-expanded=true]')
    if (!panel || !trigger) return

    const links = panel.querySelectorAll('a')
    const forwardTab = event.key === 'Tab' && !event.shiftKey
    if (event.key === 'Escape') {
      trigger.focus()
      setActiveMenu(null)
    } else if (target === trigger && (forwardTab || event.key === 'ArrowDown' || event.key === 'Enter')) {
      event.preventDefault()
      links[0]?.focus()
    } else if (target === links[0] && event.key === 'Tab' && event.shiftKey) {
      event.preventDefault()
      trigger.focus()
    } else if (target === links[links.length - 1] && forwardTab) {
      event.preventDefault()
      const next = trigger.nextElementSibling ?? event.currentTarget.querySelector('.wordmark')
      if (next instanceof HTMLElement) next.focus()
    }
  }

  return <>
    <div className="announcement">İstanbul’da el işçiliğiyle, size özel <span>—</span> <Link href="/butigimiz">Butiğimizi keşfedin <ArrowRight size={12} /></Link></div>
    <header className="site-header"
      onMouseOver={(event) => {
        if (event.target instanceof Element && event.target.closest('.wordmark, .desktop-nav-right, .header-actions, .desktop-nav > a')) {
          setActiveMenu(null)
        }
      }}
      onMouseLeave={() => { if (!menuRef.current?.contains(document.activeElement)) setActiveMenu(null) }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActiveMenu(null)
      }}
      onFocus={(event) => {
        if (!event.target.closest('.nav-menu-trigger, .mega-menu')) setActiveMenu(null)
      }}
      onKeyDown={handleNavigationKey}
    >
      <button className="mobile-menu icon-button" aria-label="Menüyü aç" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><Menu /></button>
      <nav className="desktop-nav" aria-label="Ana navigasyon">
        <Link href="/">Ana Sayfa</Link>
        {navGroups.map((item) => <button key={item.label} className="nav-menu-trigger" aria-expanded={activeMenu === item.label} onMouseEnter={() => setActiveMenu(item.label)} onFocus={() => setActiveMenu(item.label)} onClick={() => setActiveMenu(item.label)}>{item.label}</button>)}
      </nav>
      <Link href="/" className="wordmark" aria-label="Nârin ana sayfa"><span>NÂRİN</span><small>İSTANBUL · FINE JEWELLERY</small></Link>
      <nav className="desktop-nav desktop-nav-right" aria-label="İkincil navigasyon"><Link href="/hakkimizda">Hakkımızda</Link><Link href="/gunluk">Günlük</Link><Link href="/iletisim">İletişim</Link></nav>
      <div className="header-actions"><button className="icon-button" aria-label="Arama" onClick={openSearch}><Search /></button><button className="icon-button favorite-head" type="button" aria-label={`Favoriler, ${favoritesCount} ürün`} aria-expanded={favoritesOpen} onClick={() => setFavoritesOpen(true)}><Heart />{favoritesCount > 0 && <span className="favorite-count">{favoritesCount}</span>}</button></div>
      {activeMenu && <div className="mega-menu" ref={menuRef} onMouseEnter={() => setActiveMenu(activeMenu)}><div className="mega-categories">{categories.map((item) => <Link href={item.href} key={item.label} onClick={closeOverlays}>{item.label}<ArrowRight size={13} /></Link>)}</div><div className="mega-feature"><img src={navGroups.find((item) => item.label === activeMenu)?.image} alt="Nârin koleksiyonundan seçki" /><div><span className="eyebrow">{activeMenu.toLocaleUpperCase('tr')} KOLEKSİYONU</span><Link onClick={closeOverlays} href={navGroups.find((item) => item.label === activeMenu)?.href || '/koleksiyonlar'}>{navGroups.find((item) => item.label === activeMenu)?.note}<ArrowRight size={14} /></Link></div></div><div className="mega-note">İncelikle tasarlandı.<br />Ömür boyu sizinle.</div></div>}
    </header>
    {menuOpen && <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobil menü" ref={mobileRef} tabIndex={-1}><div className="drawer-head"><Link className="wordmark" href="/" onClick={closeOverlays}>NÂRİN<small>İSTANBUL · FINE JEWELLERY</small></Link><button className="icon-button" aria-label="Menüyü kapat" onClick={() => setMenuOpen(false)}><X /></button></div><nav>{[['Koleksiyonlar','/koleksiyonlar'],['Altın','/koleksiyonlar/altin'],['Pırlanta','/koleksiyonlar/pirlanta'],['Alyans','/koleksiyonlar/alyans'],['Günlük','/gunluk'],['Hakkımızda','/hakkimizda'],['İletişim','/iletisim']].map(([label, href]) => <Link key={label} href={href} onClick={() => setMenuOpen(false)}>{label}<ArrowRight size={16} /></Link>)}</nav><p>İstanbul’da özenle tasarlandı.</p></div>}
    {searchOpen && <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Ürün arama" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false) }} ref={searchRef} tabIndex={-1}><div className="search-sheet"><div className="search-sheet-top"><span className="eyebrow">NÂRİN’DE ARAYIN</span><button className="icon-button" aria-label="Aramayı kapat" onClick={() => setSearchOpen(false)}><X /></button></div><label className="search-input-wrap" htmlFor="site-search"><Search size={21} /><input id="site-search" maxLength={maxSearchLength} data-autofocus="true" aria-label="Ürün arama" value={query} onChange={(event) => setQuery(event.target.value.slice(0, maxSearchLength))} onKeyDown={(event) => { if (event.key === 'Enter' && query.trim()) setSearch(query) }} placeholder="Bir parça, materyal veya koleksiyon arayın" /></label><div className="search-content">{query.trim() ? <><p className="search-result-count" role="status">{results.length} parça bulundu</p>{results.length ? <div className="search-results">{results.map((product) => <Link href={`/urun/${product.slug}`} key={product.id} onClick={() => { setSearch(query); setSearchOpen(false) }}><img src={product.image} alt="" /><span><b>{product.name}</b><small>{product.categoryLabel} · {product.material}</small></span><ArrowRight size={15} /></Link>)}</div> : <div className="search-empty"><h3>Aradığınız parçayı bulamadık.</h3><p>Başka bir kelime deneyin veya koleksiyonlara göz atın.</p><Link className="text-link" href="/koleksiyonlar" onClick={() => setSearchOpen(false)}>Koleksiyonları keşfet <ArrowRight size={14} /></Link></div>}</> : <><div className="search-group"><span className="eyebrow">ÖNERİLEN ARAMALAR</span><div className="search-suggestions">{['Tektaş', 'Alyans', 'İnci', 'Altın bilezik'].map((item) => <button key={item} onClick={() => setSearch(item)}>{item}</button>)}</div></div><div className="search-group"><span className="eyebrow">SON ARAMALAR</span><div className="search-suggestions">{(recent.length ? recent : ['Pırlanta', 'Yüzük', 'Kolye']).map((item) => <button key={item} onClick={() => setSearch(item)}>{item}</button>)}</div></div></>}</div></div></div>}
    {favoritesOpen && <div className="favorites-drawer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFavoritesOpen(false) }}><aside className="favorites-drawer" role="dialog" aria-modal="true" aria-labelledby="favorites-drawer-title" ref={favoritesRef} tabIndex={-1}><div className="favorites-drawer-head"><span className="eyebrow">SİZE AİT BİR SEÇKİ</span><button className="icon-button" aria-label="Favorileri kapat" onClick={() => setFavoritesOpen(false)}><X /></button></div><h2 id="favorites-drawer-title">Favorileriniz<span>.</span></h2>{favoriteIds.length ? <><div className="favorites-drawer-items">{products.filter((product) => favoriteIds.includes(product.id)).map((product) => <article key={product.id}><Link href={`/urun/${product.slug}`} onClick={() => setFavoritesOpen(false)}><img src={product.image} alt={product.name} /><span><b>{product.name}</b><small>{product.purity} · {product.categoryLabel}</small></span></Link><button aria-label={`${product.name} favorilerden çıkar`} onClick={() => removeFavorite(product.id)}><X size={15} /></button></article>)}</div><Link className="button button-dark favorites-drawer-link" href="/favoriler" onClick={() => setFavoritesOpen(false)}>Tüm favorileri gör <ArrowRight size={15} /></Link></> : <div className="favorites-drawer-empty"><Heart size={22} /><p>Henüz kaydettiğiniz bir parça yok.</p><Link href="/koleksiyonlar" className="text-link" onClick={() => setFavoritesOpen(false)}>Koleksiyonları keşfet <ArrowRight size={14} /></Link></div>}</aside></div>}
    <div className="gold-market"><button className="gold-market-toggle" aria-expanded={goldOpen} onClick={() => setGoldOpen(!goldOpen)}><span>ALTIN PİYASASI <i>ÖRNEK VERİ</i></span><span className="gold-market-sample">Gram Altın <b>2.910,40 ₺</b><small>+0,42%</small></span><span className="gold-market-open">{goldOpen ? 'Fiyatları gizle' : 'Detaylı fiyatlar'} <span>{goldOpen ? '−' : '+'}</span></span></button>{goldOpen && <div className="gold-market-detail"><div className="gold-market-heading"><span className="eyebrow">GÜNLÜK PİYASA GÖRÜNÜMÜ · ÖRNEK VERİ</span><span>Son güncelleme: 14.12.2026 · 10.30</span></div><div className="gold-table"><div className="gold-table-head"><span>ÜRÜN</span><span>ALIŞ</span><span>SATIŞ</span><span>DEĞİŞİM</span></div>{goldRows.map(([name, buy, sell, change]) => <div className="gold-table-row" key={name}><span>{name}</span><span>{buy}</span><span>{sell}</span><span>{change}</span></div>)}</div><p>Gösterilen fiyatlar yalnızca arayüz örneğidir; güncel piyasa fiyatı değildir.</p></div>}</div>
  </>
}
