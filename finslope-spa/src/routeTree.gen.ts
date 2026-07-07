/* eslint-disable */
// @ts-nocheck

import { Route as rootRouteImport } from './routes/__root'
import { Route as RiskRouteImport } from './routes/risk'
import { Route as ProfileRouteImport } from './routes/profile'
import { Route as PlanRouteImport } from './routes/plan'
import { Route as PersonalRouteImport } from './routes/personal'
import { Route as DashboardRouteImport } from './routes/dashboard'
import { Route as CategoriesRouteImport } from './routes/categories'
import { Route as BlueprintRouteImport } from './routes/blueprint'
import { Route as AlignRouteImport } from './routes/align'
import { Route as IndexRouteImport } from './routes/index'

const RiskRoute = RiskRouteImport.update({ id: '/risk', path: '/risk', getParentRoute: () => rootRouteImport } as any)
const ProfileRoute = ProfileRouteImport.update({ id: '/profile', path: '/profile', getParentRoute: () => rootRouteImport } as any)
const PlanRoute = PlanRouteImport.update({ id: '/plan', path: '/plan', getParentRoute: () => rootRouteImport } as any)
const PersonalRoute = PersonalRouteImport.update({ id: '/personal', path: '/personal', getParentRoute: () => rootRouteImport } as any)
const DashboardRoute = DashboardRouteImport.update({ id: '/dashboard', path: '/dashboard', getParentRoute: () => rootRouteImport } as any)
const CategoriesRoute = CategoriesRouteImport.update({ id: '/categories', path: '/categories', getParentRoute: () => rootRouteImport } as any)
const BlueprintRoute = BlueprintRouteImport.update({ id: '/blueprint', path: '/blueprint', getParentRoute: () => rootRouteImport } as any)
const AlignRoute = AlignRouteImport.update({ id: '/align', path: '/align', getParentRoute: () => rootRouteImport } as any)
const IndexRoute = IndexRouteImport.update({ id: '/', path: '/', getParentRoute: () => rootRouteImport } as any)

export interface FileRoutesByFullPath {
  '/': typeof IndexRoute
  '/align': typeof AlignRoute
  '/blueprint': typeof BlueprintRoute
  '/categories': typeof CategoriesRoute
  '/dashboard': typeof DashboardRoute
  '/personal': typeof PersonalRoute
  '/plan': typeof PlanRoute
  '/profile': typeof ProfileRoute
  '/risk': typeof RiskRoute
}
export interface FileRoutesByTo {
  '/': typeof IndexRoute
  '/align': typeof AlignRoute
  '/blueprint': typeof BlueprintRoute
  '/categories': typeof CategoriesRoute
  '/dashboard': typeof DashboardRoute
  '/personal': typeof PersonalRoute
  '/plan': typeof PlanRoute
  '/profile': typeof ProfileRoute
  '/risk': typeof RiskRoute
}
export interface FileRoutesById {
  __root__: typeof rootRouteImport
  '/': typeof IndexRoute
  '/align': typeof AlignRoute
  '/blueprint': typeof BlueprintRoute
  '/categories': typeof CategoriesRoute
  '/dashboard': typeof DashboardRoute
  '/personal': typeof PersonalRoute
  '/plan': typeof PlanRoute
  '/profile': typeof ProfileRoute
  '/risk': typeof RiskRoute
}
export interface FileRouteTypes {
  fileRoutesByFullPath: FileRoutesByFullPath
  fullPaths: '/' | '/align' | '/blueprint' | '/categories' | '/dashboard' | '/personal' | '/plan' | '/profile' | '/risk'
  fileRoutesByTo: FileRoutesByTo
  to: '/' | '/align' | '/blueprint' | '/categories' | '/dashboard' | '/personal' | '/plan' | '/profile' | '/risk'
  id: '__root__' | '/' | '/align' | '/blueprint' | '/categories' | '/dashboard' | '/personal' | '/plan' | '/profile' | '/risk'
  fileRoutesById: FileRoutesById
}
export interface RootRouteChildren {
  IndexRoute: typeof IndexRoute
  AlignRoute: typeof AlignRoute
  BlueprintRoute: typeof BlueprintRoute
  CategoriesRoute: typeof CategoriesRoute
  DashboardRoute: typeof DashboardRoute
  PersonalRoute: typeof PersonalRoute
  PlanRoute: typeof PlanRoute
  ProfileRoute: typeof ProfileRoute
  RiskRoute: typeof RiskRoute
}

declare module '@tanstack/react-router' {
  interface FileRoutesByPath {
    '/risk': { id: '/risk'; path: '/risk'; fullPath: '/risk'; preLoaderRoute: typeof RiskRouteImport; parentRoute: typeof rootRouteImport }
    '/profile': { id: '/profile'; path: '/profile'; fullPath: '/profile'; preLoaderRoute: typeof ProfileRouteImport; parentRoute: typeof rootRouteImport }
    '/plan': { id: '/plan'; path: '/plan'; fullPath: '/plan'; preLoaderRoute: typeof PlanRouteImport; parentRoute: typeof rootRouteImport }
    '/personal': { id: '/personal'; path: '/personal'; fullPath: '/personal'; preLoaderRoute: typeof PersonalRouteImport; parentRoute: typeof rootRouteImport }
    '/dashboard': { id: '/dashboard'; path: '/dashboard'; fullPath: '/dashboard'; preLoaderRoute: typeof DashboardRouteImport; parentRoute: typeof rootRouteImport }
    '/categories': { id: '/categories'; path: '/categories'; fullPath: '/categories'; preLoaderRoute: typeof CategoriesRouteImport; parentRoute: typeof rootRouteImport }
    '/blueprint': { id: '/blueprint'; path: '/blueprint'; fullPath: '/blueprint'; preLoaderRoute: typeof BlueprintRouteImport; parentRoute: typeof rootRouteImport }
    '/align': { id: '/align'; path: '/align'; fullPath: '/align'; preLoaderRoute: typeof AlignRouteImport; parentRoute: typeof rootRouteImport }
    '/': { id: '/'; path: '/'; fullPath: '/'; preLoaderRoute: typeof IndexRouteImport; parentRoute: typeof rootRouteImport }
  }
}

const rootRouteChildren: RootRouteChildren = {
  IndexRoute, AlignRoute, BlueprintRoute, CategoriesRoute,
  DashboardRoute, PersonalRoute, PlanRoute, ProfileRoute, RiskRoute,
}

export const routeTree = rootRouteImport
  ._addFileChildren(rootRouteChildren)
  ._addFileTypes<FileRouteTypes>()
