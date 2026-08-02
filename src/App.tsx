import { useState } from "react";
import { Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { CatalogPage } from "./pages/CatalogPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { OrdersPage } from "./pages/OrdersPage";
import { OrderDetailPage } from "./pages/OrderDetailPage";
import { ProfilePage } from "./pages/ProfilePage";
import { LibraryPage } from "./pages/LibraryPage";
import { useCurrentUser } from "./lib/useCurrentUser";
import { getCart } from "./lib/cart";

export default function App() {
  const { user, loading, reload } = useCurrentUser();
  const [cartIds, setCartIds] = useState<number[]>(getCart());

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} cartCount={cartIds.length} />
      <main>
        <Routes>
          <Route path="/" element={<CatalogPage onCartChange={setCartIds} />} />
          <Route
            path="/checkout"
            element={
              <CheckoutPage user={user} userLoading={loading} onProfileSaved={reload} onCartChange={setCartIds} />
            }
          />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/profile" element={user ? <ProfilePage user={user} onSaved={reload} /> : <RedirectHome />} />
        </Routes>
      </main>
    </div>
  );
}

function RedirectHome() {
  window.location.href = "/";
  return null;
}
