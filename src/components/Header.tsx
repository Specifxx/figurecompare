import Link from "next/link";
import { Logo } from "./Logo";
import { RegionPicker } from "./RegionPicker";
import { PhoneSearch } from "./PhoneSearch";
import { SearchBox } from "./SearchBox";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import { EbayNavBox } from "./EbayStrip";
import { CartHeaderLink } from "./cart/CartHeaderLink";
import { AccountHeaderLink } from "./Premium";
import { PremiumMenu } from "./plans/PremiumMenu";
import { HeaderMenus } from "./HeaderMenus";
import type { HeaderMenu, NavGroup } from "@/lib/nav";


export function Header({ groups, menus }: { groups: NavGroup[]; menus: HeaderMenu[] }) {
  const links = (t: string) => groups.find((g) => g.title === t)?.links ?? [];
  const quick = [...links("Collectible lines"), ...links("Series & characters").filter((l) => l.href === "/series" || l.href === "/characters"), ...links("Deals & stock").filter((l) => ["/deals", "/preorders", "/new"].includes(l.href))];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card/90 backdrop-blur">
      <div className="relative mx-auto flex max-w-6xl items-center gap-1.5 px-3 sm:gap-3 sm:px-4 py-2.5 xl:max-w-[1440px]">
        <Link href="/" prefetch={false} className="shrink-0" aria-label="FigureCompare home">
          <Logo wordmark="hidden min-[520px]:inline" />
        </Link>
        <HeaderMenus menus={menus} />
        <div className="hidden min-w-0 flex-1 md:block lg:hidden xl:block">
          <SearchBox />
        </div>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          {/* Phones: one row (owner, 2026-12-26: "I don't want two rows for the header"); the button lays the search over it. So does a small laptop, where the menus left the box no room. */}
          <PhoneSearch button="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink hover:bg-sunk md:hidden lg:grid xl:hidden" bar="bg-card px-3 xl:hidden">
            <SearchBox />
          </PhoneSearch>
          {/* Premium (owner, 2026-12-25: a drop-down with every feature, on every site): in the header from xl, in the menu below it. */}
          <PremiumMenu className="hidden xl:block" />
          <AccountHeaderLink />
          <RegionPicker compact />
          <ThemeToggle />
          {/* The cart list (components/cart, owner 2026-11-06); on a phone it is in the bar at the foot of the screen. */}
          <CartHeaderLink className="hidden text-soft hover:text-ink md:inline-flex" />
          <MobileMenu groups={groups} footer={<EbayNavBox placement="menu" />} />
        </div>
      </div>
      {/* On a tablet the quick chips (the lines, then series and characters, how a collector looks, drawn from the same groups); from lg the header menus carry them, and on a phone the menu does. */}
      <nav aria-label="Sections" className="mx-auto hidden max-w-6xl overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:block lg:hidden">
        <ul className="flex gap-1.5 whitespace-nowrap">
          {quick.map((n) => (
            <li key={n.href}>
              <Link prefetch={false} href={n.href} className="chip border border-line bg-card px-3 py-1 text-sm text-ink transition hover:border-soft">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
