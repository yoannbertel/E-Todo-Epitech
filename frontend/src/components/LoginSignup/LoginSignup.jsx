import "./LoginSignup.css";

import { useState } from "react";
import useLocalStorage from "use-local-storage";

import user_icon from "../Image/user_black.svg"
import passoword_icon from "../Image/password_black.svg";
import email_icon from "../Image/email_black.svg";

import { Toggle } from "../Toggle/Toggle";

import { accountServices } from "../services/account.services";
import { useNavigate } from "react-router-dom";
import { Navigate } from "react-router-dom";

const LoginSignup = () => {

  const navigate = useNavigate();
  const [isDark, setIsDark] = useLocalStorage("isDark", true);
  const [action, setAction] = useState("Sign Up");
  const [formData, setFormData] = useState({
    name: "",
    firstname: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");
  
  if (!(token === null)) {
    return <Navigate to="/dashboard" />;
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError("");
  };

  const handleSubmit = async () => {
    setError("");
    setLoading(true);

    try {
      if (action === "Login") {
        // Login API call
        const response = await fetch("http://localhost:4000/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password
          })
        });

        const data = await response.json();

        if (response.ok) {
          accountServices.SaveToken(data.token);
          navigate("/dashboard");
        } else {
          setError(data.message || "Erreur lors de la connexion");
        }

      } else {
        // Register API call
        const response = await fetch("http://localhost:4000/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name,
            firstname: formData.firstname,
            email: formData.email,
            password: formData.password
          })
        });

        const data = await response.json();

        if (response.ok) {
          setAction("Login");
          setFormData({ name: "", firstname: "", email: "", password: "" });
        } else {
          setError(data.message || "Erreur lors de l'inscription");
        }
      }
    } catch (err) {
      console.error("Error:", err);
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="body" data-mode={isDark ? "dark" : "light"}>
      <Toggle isChecked={isDark} handleChange={() => setIsDark(!isDark)} />
      <div className="container">
        <div className="header">
          <div className="text">{action}</div>
          <div className="underline"></div>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="inputs">

          {action === "Login" ? <div></div> :
            <div className="input">
              <img src={user_icon} alt="user_icon" className="user_icon" />
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={formData.name}
                onChange={handleInputChange}
              />
            </div>}

          {action === "Login" ? <div></div> :
            <div className="input">
              <img src={user_icon} alt="user_icon" className="user_icon" />
              <input
                type="text"
                name="firstname"
                placeholder="Firstname"
                value={formData.firstname}
                onChange={handleInputChange}
              />
            </div>}

          <div className="input">
            <img src={email_icon} alt="email_icon" className="email_icon" />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleInputChange}
            />
          </div>

          <div className="input">
            <img src={passoword_icon} alt="password_icon" className="password_icon" />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div className="submit-button-wrapper">
          <button
            className="submit-main"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Chargement..." : (action === "Login" ? "Se connecter" : "S'inscrire")}
          </button>
        </div>

        <div className="submit-container">
          <div
            className={action === "Login" ? "submit gray" : "submit"}
            onClick={() => setAction("Sign Up")}
          >
            Sign Up
          </div>
          <div
            className={action === "Sign Up" ? "submit gray" : "submit"}
            onClick={() => setAction("Login")}
          >
            Login
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginSignup;