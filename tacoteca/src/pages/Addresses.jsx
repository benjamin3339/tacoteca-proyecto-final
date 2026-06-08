import React, { useEffect, useState, useCallback } from "react";
import { MapPin } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import api from "../config/api";

// IMPORTACIONES CONSERVADAS
import AddressCard from "../components/AddressCard.jsx";
import AddressForm from "../components/AddressForm.jsx";

const Addresses = () => {
  const { updateUser } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const initialFormState = { label: "", address: "", city: "", state: "", zip: "", isDefault: false };
  const [form, setForm] = useState(initialFormState);

  const resetForm = () => {
    setForm(initialFormState);
    setEditingId(null);
    setShowForm(false);
  };

  const getLocation = (retries = 3) => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("La geolocalización no está soportada por tu navegador"));
        return;
      }

      const attempt = () => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          },
          (error) => {
            if (retries > 0) {
              retries--;
              setTimeout(attempt, 1000);
            } else {
              reject(new Error(error.message || "No se pudieron obtener las coordenadas"));
            }
          },
          { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
        );
      };
      attempt();
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const loadToast = toast.loading("Sincronizando ubicación y guardando...");
    try {
      let coords = { lat: null, lng: null };
      
      try {
        coords = await getLocation();
      } catch (geoError) {
        console.warn("Geolocalización omitida:", geoError.message);
      }

      const payload = { ...form, ...coords };

      if (editingId) {
        const { data } = await api.put(`/addresses/${editingId}`, payload);
        setAddresses(data.addresses || []);
        updateUser({ addresses: data.addresses });
        toast.success("¡Dirección actualizada correctamente!", { id: loadToast });
      } else {
        const { data } = await api.post(`/addresses`, payload);
        setAddresses(data.addresses || []);
        updateUser({ addresses: data.addresses });
        toast.success("¡Dirección agregada correctamente!", { id: loadToast });
      }
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Ocurrió un error", { id: loadToast });
    }
  };

  const onEditHandler = (addr) => {
    setForm({
      label: addr.label,
      address: addr.address,
      city: addr.city,
      state: addr.state || "",
      zip: addr.zip,
      isDefault: addr.isDefault || false,
    });
    setEditingId(addr._id || addr.id);
    setShowForm(true);
  };

  const fetchAddresses = useCallback(() => {
    api
      .get("/addresses")
      .then(({ data }) => {
        setAddresses(data.addresses || []);
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || error?.message || "Error al cargar direcciones");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  return (
    // FONDO NEGRO ABSOLUTO (Estilo Spotify Base)
    <div className="min-h-screen bg-[#000000] text-white selection:bg-[#FF8C00] selection:text-white py-10 px-4 mb-20">
      <div className="max-w-4xl mx-auto">
        
        {/* Encabezado Principal */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold tracking-tight">
            Mis <span className="text-[#FF8C00]">Direcciones</span>
          </h1>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              // BOTÓN NARANJA CON BLANCO
              className="bg-[#FF8C00] hover:bg-opacity-90 text-white text-xs font-bold px-5 py-2.5 rounded-full flex items-center gap-2 transition-all cursor-pointer"
            >
              <span className="text-sm font-light">+</span> Agregar Dirección
            </button>
          )}
        </div>

        {/* Componente Formulario (Hereda el contexto oscuro) */}
        {showForm && (
          <div className="mb-8">
            <AddressForm
              form={form}
              setForm={setForm}
              editingId={editingId}
              handleSubmit={handleSubmit}
              resetForm={resetForm}
            />
          </div>
        )}

        {/* Lista Dinámica de Direcciones */}
        {loading ? (
          <div className="text-center py-20 text-[#A7A7A7] flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-[#FF8C00] border-t-transparent rounded-full animate-spin"></div>
            <span className="text-xs font-medium">Localizando tus puntos de entrega...</span>
          </div>
        ) : addresses.length === 0 ? (
          // GRIS CONTENEDOR (Estilo Spotify Cards) con textos blancos y grises claros
          <div className="text-center py-16 bg-[#121212] text-white rounded-2xl border border-white/5 p-8 max-w-xl mx-auto relative overflow-hidden">
            <MapPin className="size-12 text-[#A7A7A7] mx-auto mb-4" />
            <h2 className="text-lg font-bold tracking-tight text-white mb-2">
              Sin direcciones guardadas
            </h2>
            <p className="text-xs text-[#A7A7A7] max-w-xs mx-auto mb-6">
              Registra dónde quieres recibir tus órdenes para hacer tus próximos pedidos a la velocidad de la luz.
            </p>
            
            {/* BOTÓN NARANJA CON BLANCO */}
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex px-6 py-2.5 bg-[#FF8C00] text-white text-xs font-bold rounded-full hover:bg-opacity-90 transition-all cursor-pointer"
            >
              Dar de alta dirección
            </button>
          </div>
        ) : (
          // Contenedor de Tarjetas de Direcciones
          <div className="space-y-4">
            {addresses.map((addr) => (
              <AddressCard
                key={addr._id || addr.id}
                addr={addr}
                onEditHandler={onEditHandler}
                setAddresses={setAddresses}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Addresses;