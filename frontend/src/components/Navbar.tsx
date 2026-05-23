import { Link, useNavigate } from "@tanstack/react-router";
import { useCartStore, useUserStore } from '../../lib/store';
import { useMutation } from "@apollo/client";
import { gql } from "@apollo/client";
import { client } from "../graphql/client";


const LOGOUT_MUTATION = gql`
  mutation Logout {
    logout
  }
`;

const navPublicItems = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "Contact", path: "/contact" },
];

const navAuthItems = [
  { name: "Dashboard", path: "/dashboard" },
  { name: "Profile", path: "/profile" },
];

const navGuestItems = [
  { name: "Login", path: "/login" },
  { name: "Register", path: "/register" },
];

export default function Navbar() {
  const { user, logout } = useUserStore();
  const [logoutMutation] = useMutation(LOGOUT_MUTATION);

  const navigate = useNavigate();

  const cartCount = useCartStore((state) =>
    state.cart.reduce(
      (total, item) => total + item.quantity,
      0
    )
  );

  const isLoggedIn = !!user;

const handleLogout = async () => {
  try {
    await logoutMutation();
  } catch (error) {
    console.error(error);
  } finally {
    localStorage.removeItem("token");

    logout();

    // clear Apollo cache
    await client.clearStore();

    // SPA navigation (correct way)
    navigate({ to: "/" });
  }
};

  return (
    <div className="px-10 md:px-20 py-3">
      <div className="flex justify-between items-center">
        <div className="flex gap-2 items-center">
          <Link to={'/'}>
            <h2 className="text-2xl font-bold">Todo GraphQL</h2>
          </Link>
          {/* USER NAME */}
          {isLoggedIn && (
            <span className="text-sm font-medium text-gray-700">
              Welcome! {user?.name} {user?.role}
            </span>
          )}
        </div>

        <div className="flex gap-2">
          {/* Public */}
          {navPublicItems.map((item) => (
            <div key={item.name}>
              <Link to={item.path}>{item.name}</Link>
            </div>
          ))}

          {/* Guest */}
          {!isLoggedIn &&
            navGuestItems.map((item) => (
              <div key={item.name}>
                <Link to={item.path}>{item.name}</Link>
              </div>
            ))}

          {/* cart */}
          <div className="relative">
            <Link to="/cart">
             Cart
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-red-500 text-xs px-2 py-1 rounded-full text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>

          {/* Admin only */}
          {/* {user?.role === "admin" &&
            navAuthItems.map((item) => (
              <div key={item.name}>
                <Link to={item.path}>{item.name}</Link>
              </div>
            ))} */}

            {
  isLoggedIn &&
  navAuthItems.map((item) => (
    <div key={item.name}>
      <Link to={item.path}>
        {item.name}
      </Link>
    </div>
  ))
}

          {/* LOGOUT */}
          {isLoggedIn && (
            <button
              onClick={handleLogout}
              className="text-red-600 font-semibold hover:underline cursor-pointer"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </div>
  );
}