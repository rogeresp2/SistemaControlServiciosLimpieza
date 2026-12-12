import { useState } from 'react'
import './App.css'
import Dashboard from './pages/Dashboard'
import Clientes from './pages/Clientes'
import Empleados from './pages/Empleados'
import Servicios from './pages/Servicios'
import Trabajos from './pages/Trabajos'
import Asignaciones from './pages/Asignaciones'

const navigation = [
    { id: 'inicio', label: 'Inicio', icon: '⌂' },
    { id: 'clientes', label: 'Clientes', icon: '♙' },
    { id: 'empleados', label: 'Empleados', icon: '♧' },
    { id: 'servicios', label: 'Servicios', icon: '▤' },
    { id: 'trabajos', label: 'Trabajos', icon: '▣' },
    { id: 'asignaciones', label: 'Asignaciones', icon: '⇄' },
]

function App() {
    const [activePage, setActivePage] = useState('inicio')

    const currentPage = navigation.find(
        (item) => item.id === activePage
    )

    return (
        <div className="app-container">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">S</div>
                    <div className="brand-text">
                        <h2>CleanControl</h2>
                        <span>Panel administrativo</span>
                    </div>
                </div>

                <div className="sidebar-section">
                    <span className="sidebar-label">MENÚ PRINCIPAL</span>

                    <nav className="navigation">
                        {navigation.map((item) => (
                            <button
                                key={item.id}
                                className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                                onClick={() => setActivePage(item.id)}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="sidebar-footer">
                    <span className="status-indicator"></span>
                    Sistema de gestión
                </div>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <div>
                        <span className="breadcrumb">Sistema /</span>
                        <span className="breadcrumb-current">
                            {currentPage.label}
                        </span>
                    </div>

                    <div className="user-profile">
                        <div className="user-avatar">A</div>
                        <div className="user-info">
                            <strong>Administrador</strong>
                            <span>Panel de control</span>
                        </div>
                    </div>
                </header>

                <div className="page-content">
                    {activePage === 'inicio' ? (
                        <Dashboard
                            onNavigate={setActivePage}
                            navigation={navigation}
                            activePage={activePage}
                        />
                    ) : activePage === 'clientes' ? (
                        <Clientes />
                    ) : activePage === 'empleados' ? (
                        <Empleados />
                    ) : activePage === 'servicios' ? (
                        <Servicios />
                    ) : activePage === 'trabajos' ? (
                        <Trabajos />
                    ) : activePage === 'asignaciones' ? (
                        <Asignaciones />
                    ) : null}
                </div>
            </main>
        </div>
    )
}

export default App
