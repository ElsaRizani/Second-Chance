import { Link } from "react-router-dom";

function Button({ children, onClick, type = "button", to }) {
  if (to) {
    return (
      <Link to={to} className="custom-button">
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className="custom-button">
      {children}
    </button>
  );
}

export default Button;
