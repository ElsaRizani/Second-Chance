import Navbar from "../components/layout/Navbar/Navbar";
import Sidebar from "../components/layout/Sidebar/Sidebar";
//import Footer from "../components/layout/Footer/Footer";

const MainLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="ml-64 min-h-screen flex-1 p-8">
        <Navbar />
        {children}
        {/*<Footer /> */}
      </main>
    </div>
  );
};

export default MainLayout;
