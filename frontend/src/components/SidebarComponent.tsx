import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, Box } from 'lucide-react';

const Sidebar: React.FC = () => {
    const navItems = [
        { to: "/", icon: <LayoutDashboard size={20}/>, label: "Dashboard" },
        { to: "/products", icon: <Package size={20}/>, label: "Products" },
        { to: "/raw-materials", icon: <Box size={20}/>, label: "Raw Materials" },
    ];

    return (
        <aside className="w-64 bg-slate-900 text-white min-h-screen p-4 flex flex-col">
            <div className="text-xl font-bold mb-8 px-2 border-b
            border-slate-700 pb-4 text-blue-400">
                Autoflex Stock
            </div>
            <nav className="space-y-2 flex-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                            `flex items-center p-3 rounded transition-colors ${
                                isActive ? 'bg-blue-600 text-white' : 
                                    'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        {item.icon}
                        <span className="ml-3 font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>
            <div className="text-xs text-slate-500
            px-2 mt-auto pt-4 border-t border-slate-800">
                v1.0.0 Internal System
            </div>
        </aside>
    );
};

export default Sidebar;