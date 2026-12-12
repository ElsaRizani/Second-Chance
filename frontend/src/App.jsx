import AppRoutes from "./routes/AppRoutes";
import NotificationPopup from "./components/common/Dialogs/NotificationPopup";
import "./App.css";

function App() {
  return (
    <>
      <AppRoutes />
      <NotificationPopup />
    </>
  );
}

export default App;
