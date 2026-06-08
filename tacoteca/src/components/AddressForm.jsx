import React from "react";
import { X } from "lucide-react";

const AddressForm = ({ form, setForm, editingId, handleSubmit, resetForm }) => {
  
  // Manejador genérico para actualizar los campos del formulario
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  return (
    // CAMBIO: Contenedor gris Spotify (#121212), bordes mínimos translúcidos y texto blanco
    <div className="bg-[#121212] rounded-2xl border border-white/5 p-6 shadow-2xl mb-6 animate-fadeIn relative overflow-hidden">
      {/* Detalle visual superior de marca */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#FF8C00]" />
      
      {/* Cabecera del Formulario */}
      <div className="flex justify-between items-center mb-5 pb-3 border-b border-white/5">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">
          {editingId ? "Editar Dirección de Entrega" : "Agregar Nueva Dirección"}
        </h2>
        <button
          type="button"
          onClick={resetForm}
          className="p-1.5 text-[#A7A7A7] hover:text-white hover:bg-white/5 rounded-lg transition-all cursor-pointer"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Formulario Nativo */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Fila 1: Etiqueta (Label) */}
        <div>
          <label className="block text-[10px] font-bold text-[#A7A7A7] uppercase tracking-widest mb-1.5">
            Nombre de la Dirección (Ej: Casa, Oficina, Gimnasio)
          </label>
          <input
            type="text"
            name="label"
            required
            value={form.label}
            onChange={handleChange}
            placeholder="Casa"
            className="w-full text-xs bg-[#1C1C1C] border border-white/5 rounded-xl px-4 py-3 text-white font-medium placeholder-[#A7A7A7]/40 focus:outline-none focus:border-[#FF8C00] focus:bg-[#2A2A2A] transition-all"
          />
        </div>

        {/* Fila 2: Dirección Completa */}
        <div>
          <label className="block text-[10px] font-bold text-[#A7A7A7] uppercase tracking-widest mb-1.5">
            Calle y Número (Incluir departamento/interior)
          </label>
          <input
            type="text"
            name="address"
            required
            value={form.address}
            onChange={handleChange}
            placeholder="Av. Revolución 123, Int 4B"
            className="w-full text-xs bg-[#1C1C1C] border border-white/5 rounded-xl px-4 py-3 text-white font-medium placeholder-[#A7A7A7]/40 focus:outline-none focus:border-[#FF8C00] focus:bg-[#2A2A2A] transition-all"
          />
        </div>

        {/* Fila 3: Ciudad, Estado y Código Postal */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-[#A7A7A7] uppercase tracking-widest mb-1.5">
              Ciudad
            </label>
            <input
              type="text"
              name="city"
              required
              value={form.city}
              onChange={handleChange}
              placeholder="Monterrey"
              className="w-full text-xs bg-[#1C1C1C] border border-white/5 rounded-xl px-4 py-3 text-white font-medium placeholder-[#A7A7A7]/40 focus:outline-none focus:border-[#FF8C00] focus:bg-[#2A2A2A] transition-all"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#A7A7A7] uppercase tracking-widest mb-1.5">
              Estado / Región
            </label>
            <input
              type="text"
              name="state"
              value={form.state}
              onChange={handleChange}
              placeholder="Nuevo León"
              className="w-full text-xs bg-[#1C1C1C] border border-white/5 rounded-xl px-4 py-3 text-white font-medium placeholder-[#A7A7A7]/40 focus:outline-none focus:border-[#FF8C00] focus:bg-[#2A2A2A] transition-all"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#A7A7A7] uppercase tracking-widest mb-1.5">
              Código Postal
            </label>
            <input
              type="text"
              name="zip"
              required
              value={form.zip}
              onChange={handleChange}
              placeholder="64000"
              className="w-full text-xs bg-[#1C1C1C] border border-white/5 rounded-xl px-4 py-3 text-white font-medium placeholder-[#A7A7A7]/40 focus:outline-none focus:border-[#FF8C00] focus:bg-[#2A2A2A] transition-all"
            />
          </div>
        </div>

        {/* Fila 4: Checkbox de Dirección Predeterminada */}
        <div className="flex items-center gap-2.5 pt-1">
          <input
            type="checkbox"
            id="isDefault"
            name="isDefault"
            checked={form.isDefault}
            onChange={handleChange}
            className="w-4 h-4 rounded-md border-white/10 text-[#FF8C00] focus:ring-[#FF8C00] cursor-pointer accent-[#FF8C00] bg-[#1C1C1C]"
          />
          <label
            htmlFor="isDefault"
            className="text-xs text-[#A7A7A7] font-medium select-none cursor-pointer hover:text-white transition-colors"
          >
            Establecer como dirección de entrega predeterminada
          </label>
        </div>

        {/* Fila 5: Botones de Acción */}
        <div className="flex justify-end gap-3 pt-4 border-t border-white/5 text-xs">
          <button
            type="button"
            onClick={resetForm}
            className="px-5 py-2.5 rounded-full border border-white/10 text-[#A7A7A7] font-bold hover:bg-white/5 hover:text-white transition-all cursor-pointer active:scale-95"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#FF8C00] hover:bg-opacity-90 text-white font-black uppercase tracking-wider transition-all shadow-md shadow-[#FF8C00]/10 cursor-pointer active:scale-95"
          >
            {editingId ? "Actualizar" : "Guardar Dirección"}
          </button>
        </div>

      </form>
    </div>
  );
};

export default AddressForm;