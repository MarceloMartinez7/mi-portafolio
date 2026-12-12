import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom';
import {AuthProvider} from './context/AuthContext.jsx';
import Layout from './components/common/Layout.jsx';
import Home from './pages/Home/Home.jsx';
import Products from './pages/Products/Products.jsx';
import ProductDetail from './pages/ProductDetail/ProductDetail.jsx';
import Promotions from './pages/Promotions/Promotions.jsx';
import Brands from './pages/Brands/Brands.jsx';
import Catalogs from './pages/Catalogs/Catalogs.jsx';
import Contact from './pages/Contact/Contact.jsx';
import About from './pages/About/About.jsx';
export default function App(){return <AuthProvider><BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/,'')}><Routes><Route path="/" element={<Layout/>}><Route index element={<Home/>}/><Route path="productos" element={<Products/>}/><Route path="productos/:id" element={<ProductDetail/>}/><Route path="ofertas" element={<Promotions viewKey="promotions"/>}/><Route path="marcas" element={<Brands/>}/><Route path="catalogos" element={<Catalogs/>}/><Route path="contacto" element={<Contact/>}/><Route path="nosotros" element={<About/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Route></Routes></BrowserRouter></AuthProvider>}
