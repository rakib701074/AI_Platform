import { NAV } from './nav'

export const navByPath = (p: string) => NAV.find((n) => n.path === p)
