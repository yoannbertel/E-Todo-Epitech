let SaveToken = (token) => {
    localStorage.setItem("token", token);
};

let Logout = () => {
    localStorage.removeItem("token");
};

let GetToken = () => {
    return localStorage.getItem("token");
};

let IsLoggedIn = () => {
    let token = localStorage.getItem("token");
    return !!token;
};

export const accountServices = {
    SaveToken,
    GetToken,
    IsLoggedIn,
    Logout
};