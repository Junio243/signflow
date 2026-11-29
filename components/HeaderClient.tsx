'use client'

import type { ReactNode } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import classNames from 'classnames'
import SignFlowBrand from './SignFlowBrand'
import {
  Building2,
  ChevronDown,
  FileSignature,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Shield,
  ShieldCheck,
  User,
} from 'lucide-react'

import { supabase } from '@/lib/supabaseClient'
import { abbreviateName } from '@/lib/formatName'

type SessionUser = {
  email?: string
  user_metadata?: {
    full_name?: string
  }
}

const NAV_LINKS = [
  { href: '/local', label: 'Estação local', requiresAuth: false },
  { href: '/dashboard', label: 'Dashboard', requiresAuth: true },
  { href: '/pricing', label: 'Precos', requiresAuth: false },
  { href: '/security', label: 'Seguranca', requiresAuth: false },
  { href: '/contato', label: 'Contato', requiresAuth: false },
]

const LANDING_LINKS = [
  { href: '/#funcionalidades', label: 'Ferramentas' },
  { href: '/validate/demo', label: 'Demonstração' },
  { href: '/#institucional', label: 'Institucional' },
  { href: '/contato', label: 'Contato' },
]

export default function HeaderClient() {
  const router = useRouter()
  const pathname = usePathname()
  const dropdownRef = useRef<HTMLDivElement>(null)
  const [user, setUser] = useState<SessionUser | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const authConfigured = Boolean(supabase)

  const fetchSession = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.auth.getSession()
    setUser(data?.session?.user ?? null)
  }, [])

  useEffect(() => {
    let isMounted = true

    fetchSession()

    if (!supabase) return () => {}

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return
      setUser(session?.user ?? null)
    })

    const handleClickOutside = (event: MouseEvent) => {
      if (!dropdownRef.current) return
      if (dropdownRef.current.contains(event.target as Node)) return
      setMenuOpen(false)
    }

    window.addEventListener('click', handleClickOutside)

    return () => {
      isMounted = false
      window.removeEventListener('click', handleClickOutside)
      authListener?.subscription?.unsubscribe()
    }
  }, [fetchSession])

  useEffect(() => {
    setMenuOpen(false)
    setMobileOpen(false)
  }, [pathname])

  const displayName = useMemo(() => {
    if (!user) return null

    const fullName = user.user_metadata?.full_name
    if (fullName) return abbreviateName(fullName)

    if (user.email) {
      const emailPart = user.email.split('@')[0]
      return emailPart.charAt(0).toUpperCase() + emailPart.slice(1)
    }

    return 'Usuario'
  }, [user])

  const handleAuth = useCallback(async () => {
    if (!supabase) {
      alert('Servico de autenticacao indisponivel.')
      return
    }

    if (user) {
      await supabase.auth.signOut()
      setMenuOpen(false)
      router.push('/')
      router.refresh()
      return
    }

    const next = encodeURIComponent('/dashboard')
    router.push(`/login?next=${next}`)
  }, [router, user])

  const handleAnchorClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      setMobileOpen(false)
      if (pathname === '/' && href.startsWith('/#')) {
        e.preventDefault()
        const id = href.replace('/#', '')
        const element = document.getElementById(id)
        if (element) {
          const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
          element.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
          if (window.location.hash !== href.slice(1)) window.history.pushState(null, '', href.slice(1))
        }
      }
    },
    [pathname]
  )

  const navLinks = useMemo(() => {
    if (pathname === '/') return LANDING_LINKS
    return user ? NAV_LINKS : NAV_LINKS.filter((link) => !link.requiresAuth)
  }, [pathname, user])

  return (
    <header className="sticky top-0 z-50 border-b border-[#dce3da] bg-white/[.97] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-brand-500 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 md:hidden"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            aria-controls={mobileOpen ? 'signflow-mobile-navigation' : undefined}
            onClick={() => setMobileOpen((value) => !value)}
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>

          <Link href="/" className="rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2a644c]" aria-label="SignFlow, página inicial">
            <SignFlowBrand />
          </Link>
        </div>

        <nav aria-label="Principal" className="hidden items-center gap-1 text-sm font-medium text-slate-700 md:flex">
          {navLinks.map((link) => {
            const isActive = !link.href.includes('#') && (pathname === link.href || pathname.startsWith(`${link.href}/`))

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className={classNames(
                  'rounded-xl px-3 py-2 text-[#234c3d] transition hover:bg-[#eaf1eb] hover:text-[#172c25] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2',
                  isActive && 'bg-slate-100 text-slate-900'
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-brand-500 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <User className="h-4 w-4" aria-hidden />
                <span className="max-w-[150px] truncate text-left sm:max-w-[200px]">{displayName}</span>
                <ChevronDown className="h-4 w-4" aria-hidden />
              </button>

              {menuOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 text-sm shadow-xl">
                  <HeaderMenuLink href="/dashboard" icon={<LayoutDashboard className="h-4 w-4" aria-hidden />}>
                    Inicio
                  </HeaderMenuLink>
                  <HeaderMenuLink href="/settings" icon={<User className="h-4 w-4" aria-hidden />}>
                    Perfil e assinaturas
                  </HeaderMenuLink>
                  <HeaderMenuLink href="/sign" icon={<FileSignature className="h-4 w-4" aria-hidden />}>
                    Assinar documento
                  </HeaderMenuLink>
                  <HeaderMenuLink href="/verify" icon={<ShieldCheck className="h-4 w-4" aria-hidden />}>
                    Verificar assinatura
                  </HeaderMenuLink>
                  <HeaderMenuLink href="/history" icon={<History className="h-4 w-4" aria-hidden />}>
                    Historico
                  </HeaderMenuLink>
                  <HeaderMenuLink href="/certificates" icon={<Shield className="h-4 w-4" aria-hidden />}>
                    Certificados
                  </HeaderMenuLink>
                  <HeaderMenuLink href="/orgs" icon={<Building2 className="h-4 w-4" aria-hidden />}>
                    Organizacoes
                  </HeaderMenuLink>
                  <div className="my-1 border-t border-slate-200" />
                  <button
                    type="button"
                    onClick={handleAuth}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                    role="menuitem"
                  >
                    <LogOut className="h-4 w-4" aria-hidden />
                    Sair
                  </button>
                </div>
              )}
            </div>
          ) : authConfigured ? (
            <button
              type="button"
              onClick={handleAuth}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-brand-500 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            >
              <LogIn className="h-4 w-4" aria-hidden />
              Entrar
            </button>
          ) : (
            <Link href="/local" className="hidden rounded-lg bg-[#234c3d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#17382c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2a644c] sm:inline-flex">Abrir estação</Link>
          )}
        </div>
      </div>

      {mobileOpen && (
        <>
          <div className="mobile-overlay md:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <nav
            className="fixed right-0 top-[65px] z-50 h-[calc(100vh-65px)] w-[300px] overflow-y-auto border-l border-slate-200 bg-white px-4 py-6 text-sm font-medium text-slate-700 shadow-2xl transition-transform duration-300 ease-in-out md:hidden"
            aria-label="Menu móvel"
            id="signflow-mobile-navigation"
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive = !link.href.includes('#') && (pathname === link.href || pathname.startsWith(`${link.href}/`))

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={(e) => handleAnchorClick(e, link.href)}
                      className={classNames(
                        'flex min-h-[44px] items-center rounded-lg px-4 py-3 text-[#234c3d] transition hover:bg-[#eaf1eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
                        isActive && 'bg-slate-100 font-semibold text-slate-900'
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}

              {user && (
                <>
                  <li>
                    <Link
                      href="/settings"
                      className={classNames(
                        'flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-3 text-[#234c3d] transition hover:bg-[#eaf1eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
                        pathname === '/settings' && 'bg-slate-100 font-semibold text-slate-900'
                      )}
                    >
                      <User className="h-4 w-4" aria-hidden />
                      Perfil e assinaturas
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/certificates"
                      className={classNames(
                        'flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-3 text-[#234c3d] transition hover:bg-[#eaf1eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
                        pathname === '/certificates' && 'bg-slate-100 font-semibold text-slate-900'
                      )}
                    >
                      <Shield className="h-4 w-4" aria-hidden />
                      Certificados
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/sign"
                      className={classNames(
                        'flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-3 text-[#234c3d] transition hover:bg-[#eaf1eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
                        pathname === '/sign' && 'bg-slate-100 font-semibold text-slate-900'
                      )}
                    >
                      <FileSignature className="h-4 w-4" aria-hidden />
                      Assinar documento
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/history"
                      className={classNames(
                        'flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-3 text-[#234c3d] transition hover:bg-[#eaf1eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
                        pathname === '/history' && 'bg-slate-100 font-semibold text-slate-900'
                      )}
                    >
                      <History className="h-4 w-4" aria-hidden />
                      Historico
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/verify"
                      className={classNames(
                        'flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-3 text-[#234c3d] transition hover:bg-[#eaf1eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
                        pathname === '/verify' && 'bg-slate-100 font-semibold text-slate-900'
                      )}
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden />
                      Verificar assinatura
                    </Link>
                  </li>
                </>
              )}

              {authConfigured && <li className="mt-2">
                <button
                  type="button"
                  onClick={handleAuth}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left text-slate-700 transition hover:border-brand-500 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                >
                  {user ? 'Sair' : 'Entrar'}
                  {user ? <LogOut className="h-4 w-4" aria-hidden /> : <LogIn className="h-4 w-4" aria-hidden />}
                </button>
              </li>}
            </ul>
          </nav>
        </>
      )}
    </header>
  )
}

function HeaderMenuLink({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
    >
      {icon}
      <span>{children}</span>
    </Link>
  )
}
