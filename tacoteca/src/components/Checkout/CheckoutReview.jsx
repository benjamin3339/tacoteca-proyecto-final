import React from "react";

const CheckoutReview = ({ address, items, handlePlaceOrder, loading, total }) => {
  const currency = import.meta.env.VITE_CURRENCY_SYMBOL || "₹";

  return (
    <div className="bg-white p-5 rounded-2xl border border-app-border shadow-xs space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-app-green mb-2">Review Delivery Target</h3>
        <p className="text-xs text-app-text-light leading-relaxed bg-app-cream/30 p-3 rounded-xl border border-app-border">
          <span className="font-semibold text-app-green">{address.label}</span>
          <br />
          {address.address}, {address.city}, {address.state} {address.zip}
        </p>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-app-green mb-3">Item Breakdown</h3>
        <div className="divide-y divide-app-border max-h-[220px] overflow-y-auto pr-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3 min-w-0">
                <img src={item.product.image} alt={item.product.name} className="size-10 rounded-lg object-cover bg-app-cream/20" />
                <div className="truncate">
                  <p className="text-sm font-medium text-app-green truncate">{item.product.name}</p>
                  <p className="text-xs text-app-text-light">Qty: {item.quantity}</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-app-green ml-2">
                {currency}{(item.product.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handlePlaceOrder}
        className="w-full py-3 bg-app-green text-white font-semibold rounded-xl hover:bg-app-green-light transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md text-sm uppercase tracking-wider flex justify-center items-center gap-2"
      >
        {loading ? (
          <>
            <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Processing Order...
          </>
        ) : (
          `Place Order • ${currency}${total.toFixed(2)}`
        )}
      </button>
    </div>
  );
};

export default CheckoutReview;