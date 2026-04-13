import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                setLoading(false);
                return;
            }
            try {
                const response = await authAPI.me();
                setUser(response.data.data);
            } catch (error) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setUser(null);
            } finally {
                setLoading(false);
            }
        };
        initAuth();
    }, []);

    const login = async (email, password) => {
        try {
            const response = await authAPI.login({ email, password });
            const payload = response.data.data;
            localStorage.setItem('token', payload.token);
            localStorage.setItem('user', JSON.stringify(payload));
            setUser(payload);
            return { success: true };
        } catch (error) {
            const data = error.response?.data;
            let errorMessage = 'Login failed';
            
            if (data?.errors && data.errors.length > 0) {
                errorMessage = data.errors[0].msg;
            } else if (data?.message) {
                errorMessage = data.message;
            }
            
            return { success: false, message: errorMessage };
        }
    };

    const register = async (name, email, password) => {
        try {
            await authAPI.register({ name, email, password });
            return await login(email, password);
        } catch (error) {
            const data = error.response?.data;
            let errorMessage = 'Registration failed';
            
            if (data?.errors && data.errors.length > 0) {
                
                errorMessage = data.errors[0].msg;
            } else if (data?.message) {
                // If it's a standard backend message
                errorMessage = data.message;
            }
            
            return { success: false, message: errorMessage };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
