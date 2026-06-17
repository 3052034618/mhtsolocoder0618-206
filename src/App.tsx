import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import Home from "@/pages/Home";
import GroomerDetail from "@/pages/GroomerDetail";
import Booking from "@/pages/Booking";
import OrderDetail from "@/pages/OrderDetail";
import OrdersList from "@/pages/OrdersList";
import PetsList from "@/pages/PetsList";
import PetProfile from "@/pages/PetProfile";
import Profile from "@/pages/Profile";
import RecurringBookings from "@/pages/RecurringBookings";
import Favorites from "@/pages/Favorites";
import Notifications from "@/pages/Notifications";
import SettingsPage from "@/pages/SettingsPage";
import HelpCenter from "@/pages/HelpCenter";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-cream-100">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/groomer/:id" element={<GroomerDetail />} />
          <Route path="/booking/:groomerId" element={<Booking />} />
          <Route path="/orders" element={<OrdersList />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/pets" element={<PetsList />} />
          <Route path="/pets/:id" element={<PetProfile />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/recurring" element={<RecurringBookings />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/help" element={<HelpCenter />} />
        </Routes>
      </div>
    </Router>
  );
}
