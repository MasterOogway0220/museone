import type { RouteRecord } from 'vite-react-ssg'
import Layout from './components/Layout'
import About from './pages/About'
import Contact from './pages/Contact'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Services from './pages/Services'
import Work from './pages/Work'

export const routes: RouteRecord[] = [
  {
    path: '/', element: <Layout />, children: [
      { index: true, element: <Home /> },
      { path: 'services', element: <Services /> },
      { path: 'work', element: <Work /> },
      { path: 'about', element: <About /> },
      { path: 'contact', element: <Contact /> },
      { path: '404', element: <NotFound /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]
