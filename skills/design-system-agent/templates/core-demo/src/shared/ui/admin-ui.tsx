"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Avatar } from "@/design-system/components/avatar";
import { Badge } from "@/design-system/components/badge";
import { Button } from "@/design-system/components/button";
import { Search } from "@/design-system/components/search";
import { SideMenu, SideMenuBody, SideMenuItem, SideMenuSection } from "@/design-system/components/side-menu";
import { TextField } from "@/design-system/components/text-field";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export function AdminNav({ items, className }: { items: { href: string; label: string }[]; className?: string }) {
  const pathname = usePathname();
  return (
    <SideMenu className={className} tone="inverse" aria-label="Admin navigation">
      <SideMenuBody>
        <SideMenuSection title="Access Management">
          {items.map(item => (
            <SideMenuItem key={item.href} href={item.href} linkComponent={Link}
              current={pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"))}>
              {item.label}
            </SideMenuItem>
          ))}
        </SideMenuSection>
      </SideMenuBody>
    </SideMenu>
  );
}

export function AdminButton({ appearance = "filled", children, ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { appearance?: "filled" | "outlined" }) {
  return <Button appearance={appearance} size="medium" {...props}>{children}</Button>;
}

export function UserBadge({ enabled }: { enabled: boolean }) {
  return <Badge type={enabled ? "success" : "inverse"} priority="secondary">{enabled ? "Active" : "Disabled"}</Badge>;
}

export function AdminAvatar() { return <Avatar appearance="icon" size="small" />; }

export function UserSearch({ search }: { search: string }) {
  return <Search appearance="action" size="medium" submitButton searchAriaLabel="Search"
    aria-label="User name or email" name="search" defaultValue={search} maxLength={100} placeholder="Name or email" />;
}

export function AdminField({ label, type, ...props }: { label: string; type?: "email" } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  return <TextField label={label} type={type} labelPosition="above" {...props} />;
}

export function RolePermission({ children }: { children: ReactNode }) {
  return <Badge type="primary" priority="secondary"><bdi>{children}</bdi></Badge>;
}
