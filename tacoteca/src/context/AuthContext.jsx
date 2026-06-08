import React, { createContext, useContext, useState } from 'react'

// Inicializamos el contexto
const AuthContext = createContext(undefined)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)

  // Simulación de la función para Iniciar Sesión
  const login = async (email, password) => {
    // Aquí conectarías con tu API, Firebase, Supabase, etc.
    console.log("Intentando iniciar sesión con:", { email, password })
    
    // Simulación de retraso de red (1.5 segundos)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    
    // Simulación de éxito
    setUser({ email, name: "Usuario Tacoteca" })
  }

  // Simulación de la función para Registrarse
  const register = async (name, email, password) => {
    // Aquí conectarías con tu API, Firebase, Supabase, etc.
    console.log("Intentando registrar a:", { name, email, password })
    
    await new Promise((resolve) => setTimeout(resolve, 1500))
    
    setUser({ email, name })
  }

  return (
    <AuthContext.Provider value={{ user, login, register }}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook personalizado seguro
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth debe ser usado estrictamente dentro de un AuthProvider")
  }
  return context
}