import React, { createContext, useState } from 'react';
import { useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';


export const AuthContext = createContext();

// Pages anyone can open without logging in.
const PUBLIC_PATHS = ['/', '/landing', '/login', '/Registro'];

// Read the saved token once, so the role is known on the first render.
const savedSession = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
        return jwtDecode(token);
    } catch {
        localStorage.removeItem('token');
        return null;
    }
};

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(() => !!savedSession());
    const [role, setRole] = useState(() => savedSession()?.role ?? null);
    const [username, setUsername] = useState(() => savedSession()?.username ?? null);


    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const decodedToken = jwtDecode(token);
            setRole(decodedToken.role);
            setUsername(decodedToken.username); 
            setIsAuthenticated(true);
        }
    }, []);

    const login = (token) => {
        localStorage.setItem('token', token);
        const decodedToken = jwtDecode(token);
        setRole(decodedToken.role);
        setUsername(decodedToken.username);
        setIsAuthenticated(true);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setRole(null);
        setUsername(null);
    };

    // Send logged-out visitors on private pages to the landing page. Before,
    // this ran on every render while the role was still null, so each page
    // load redirected to /landing, and /landing redirected to itself forever.
    useEffect(() => {
        if (!role && !PUBLIC_PATHS.includes(window.location.pathname)) {
            window.location.href = '/landing';
        }
    }, [role]);

    return (
        <AuthContext.Provider value={{ isAuthenticated, role, username, login, logout }}>
        {children}
    </AuthContext.Provider>
    );
};