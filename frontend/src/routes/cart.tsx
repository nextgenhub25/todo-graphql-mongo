import { createFileRoute } from "@tanstack/react-router";
import { useCartStore } from "../../lib/store";

export const Route = createFileRoute("/cart")({
  component: RouteComponent,
});

function RouteComponent() {
  const cart = useCartStore((state) => state.cart);

  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const increaseQty = useCartStore((state) => state.increaseQty);
  const decreaseQty = useCartStore((state) => state.decreaseQty);
  const clearCart = useCartStore((state) => state.clearCart);

  // ✅ TOTAL PRICE (FIXED)
  const totalPrice = cart.reduce((acc, item) => {
    return acc + (item.price || 0) * (item.quantity || 1);
  }, 0);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-6">
        Cart
      </h1>

      {cart.length === 0 ? (
        <p className="text-center text-gray-500 font-medium">
          Cart is empty
        </p>
      ) : (
        <>
          <div className="space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="border rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                {/* LEFT SIDE */}
                <div className="flex items-center gap-4">
                  <img
                    src={`http://localhost:7200/${item.image}`}
                    alt={item.title}
                    className="w-20 h-20 object-cover rounded"
                  />

                  <div>
                    <h2 className="font-semibold text-lg">
                      {item.title}
                    </h2>

                    <p className="text-sm text-gray-500">
                      Category: {item.category?.name}
                    </p>

                    <p className="text-sm text-gray-500">
                      Status: {item.status}
                    </p>

                    <p className="text-sm text-gray-500">
                      Priority: {item.priority}
                    </p>

                    {/* ✅ PRICE */}
                    <p className="text-sm font-semibold text-teal-600">
                      Price: ${item.price || 0}
                    </p>

                    {/* ✅ TOTAL PER ITEM */}
                    <p className="text-sm font-bold text-gray-700">
                      Total: ${(item.price || 0) * (item.quantity || 1)}
                    </p>
                  </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => decreaseQty(item.id)}
                    className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300"
                  >
                    -
                  </button>

                  <span className="font-bold">
                    {item.quantity}
                  </span>

                  <button
                    onClick={() => increaseQty(item.id)}
                    className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300"
                  >
                    +
                  </button>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="bg-red-500 text-white px-4 py-1 rounded hover:bg-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* ✅ TOTAL SECTION (FIXED - NO item here) */}
          <div className="mt-8 flex justify-between items-center border-t pt-4">
            <p className="text-lg font-semibold">
              Grand Total: ${totalPrice}
            </p>

            <button
              onClick={clearCart}
              className="bg-black text-white px-5 py-2 rounded hover:bg-gray-800 cursor-pointer"
            >
              Clear Cart
            </button>
          </div>
        </>
      )}
    </div>
  );
}