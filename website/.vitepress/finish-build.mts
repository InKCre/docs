import { statSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { DefaultTheme, SiteConfig } from 'vitepress'
import { canonicalOrigin } from '../scripts/site-contract.mjs'

type MenuItem = DefaultTheme.NavItem | DefaultTheme.SidebarItem

function verifyMenu(items: MenuItem[], outDir: string, base = '') {
  for (const item of items) {
    const itemBase = 'base' in item ? (item.base ?? base) : base
    const link = 'link' in item ? item.link : undefined
    if (typeof link === 'string' && !/^(?:[\w+.-]+:|\/\/|#)/.test(link)) {
      const target = itemBase ? `${itemBase.replace(/\/$/, '')}/${link.replace(/^\//, '')}` : link
      const route = decodeURIComponent(new URL(target, canonicalOrigin).pathname)
      const file = route.endsWith('/')
        ? `${route}index.html`
        : route.replace(/(?:\.md|\.html)?$/, '.html')
      if (!statSync(join(outDir, file), { throwIfNoEntry: false })?.isFile()) {
        throw new Error(
          `Website navigation "${item.text}" points to ${target}, which did not build ${file}`
        )
      }
    }
    if ('items' in item && item.items) {
      verifyMenu(item.items, outDir, itemBase)
    }
  }
}

export async function finishBuild({ outDir, site }: SiteConfig<DefaultTheme.Config>) {
  const { nav, sidebar } = site.themeConfig
  verifyMenu(nav ?? [], outDir)
  for (const menu of Array.isArray(sidebar) ? [sidebar] : Object.values(sidebar ?? {})) {
    if (Array.isArray(menu)) {
      verifyMenu(menu, outDir)
    } else {
      verifyMenu(menu.items, outDir, menu.base)
    }
  }

  await writeFile(
    join(outDir, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${canonicalOrigin}/sitemap.xml\n`
  )
}
