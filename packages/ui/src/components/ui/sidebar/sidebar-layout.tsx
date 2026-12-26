import type { ReactNode } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '../../sidebar';
import { Origami } from 'lucide-react';
import { NavUser } from './nav-user';

export interface SidebarLayoutLink {
  label: string;
  href: string;
  icon?: ReactNode;
}

export interface SidebarLayoutSection {
  label: string;
  links: SidebarLayoutLink[];
}

interface SidebarLayoutProps {
  brand: string;
  brandDescription?: string;
  sections: SidebarLayoutSection[];
  activeHref: string;
  title: string;
  user?: { name: string; detail?: string; image?: string };
  onSignOut?: () => void;
  headerAction?: ReactNode;
  children: ReactNode;
  onNavigate: (to: string) => void;
}

/** Shared responsive application frame for routes that need sidebar navigation. */
export function SidebarLayout({
  brand,
  brandDescription,
  sections,
  activeHref,
  title,
  user,
  onSignOut,
  headerAction,
  children,
  onNavigate,
}: SidebarLayoutProps) {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="inset">
        <SidebarHeader className="flex flex-row items-center gap-3 py-2">
          <div
            className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"
            title={brand}
          >
            <Origami />
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold">{brand}</p>
            {brandDescription && (
              <p className="truncate text-xs text-muted-foreground">{brandDescription}</p>
            )}
          </div>
        </SidebarHeader>

        <SidebarContent>
          {sections.map((section) => (
            <SidebarGroup key={section.label}>
              <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {section.links.map((link) => (
                    <SidebarMenuItem key={link.href + link.label}>
                      <SidebarMenuButton
                        isActive={link.href === activeHref}
                        tooltip={link.label}
                        onClick={() => onNavigate(link.href)}
                      >
                        {link.icon ?? <span className="w-4 text-center text-xs">•</span>}
                        <span>{link.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarFooter>
          {user && onSignOut && <NavUser user={user} onSignOut={onSignOut} />}
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset className="min-h-svh">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b px-4 md:px-8">
          <SidebarTrigger />
          <div className="h-5 border-l" />
          <p className="min-w-0 flex-1 truncate text-sm font-medium">{title}</p>
          {headerAction}
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
