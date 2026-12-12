export interface MenuPage { href: string; label: string }
export interface MenuModule { id: string; name: string; pages: MenuPage[] }
export interface OpenPage { href: string; label: string; module?: string }
