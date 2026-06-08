import { Navigate, NavLink, Outlet } from "react-router-dom";
import {
  PlusIcon,
  PackageSearchIcon,
  ShoppingBagIcon,
  LogOutIcon,
  BarChart3Icon,
  ShieldIcon,
  Truck,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";

export default function AdminLayout() {
  const { user, loading } = useAuth();

  const AdminLinkData = [
    { to: "/admin", label: "Dashboard", icon: BarChart3Icon },
    { to: "/admin/products/new", label: "Agregar Platillo", icon: PlusIcon },
    { to: "/admin/products", label: "Inventario Menú", icon: PackageSearchIcon },
    { to: "/admin/orders", label: "Comandas", icon: ShoppingBagIcon },
    { to: "/admin/delivery-partners", label: "Repartidores", icon: Truck },
    { to: "/", label: "Volver a Inicio", icon: LogOutIcon },
  ];

  if (loading) return null;
  if (!user?.isAdmin) return <Navigate to="/" replace />;

  return (
    <div className="h-screen overflow-hidden bg-[#000000] text-white">
      <div className="max-lg:hidden">
        <Navbar />
      </div>
      <div className="flex flex-col h-full lg:flex-row gap-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Sidebar Estilo Spotify (Gris Contenedor) */}
        <aside className="w-full lg:w-60 shrink-0 h-fit bg-[#121212] rounded-2xl p-4 border border-white/5">
          <div className="pb-3 mb-3 border-b border-white/5">
            <h2 className="text-sm font-bold text-white flex items-center gap-2 px-2 uppercase tracking-wide">
              <ShieldIcon className="size-4 text-[#FF8C00]" /> Terminal Admin
            </h2>
          </div>
          <nav className="flex flex-col gap-1">
            {AdminLinkData.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={true}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    isActive
                      ? "bg-[#FF8C00] text-white" // Botón Activo Naranja con Blanco
                      : "text-[#A7A7A7] hover:text-white hover:bg-[#2A2A2A]" // Inactivo gris
                  }`
                }
              >
                <link.icon className="size-4 shrink-0" /> {link.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Panel Central */}
        <main className="flex-1 overflow-y-auto no-scrollbar pb-20">
          <Outlet />
        </main>
      </div>
    </div>
  );
}