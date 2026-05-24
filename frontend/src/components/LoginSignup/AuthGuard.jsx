import { Navigate } from "react-router-dom";
import { accountServices } from "../services/account.services";

const AuthGuard = ({ children }) => {
    if (!accountServices.IsLoggedIn()) {
        return <Navigate to="/" />;
    }
    return children;
};

export default AuthGuard;