import axios from "axios";

const baseURL = "http://localhost:5000/api/v1/users";

const userApis = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const googleLoginApi = (access_token) => {
  return userApis.post("/googlelogin", { access_token }, {
    withCredentials: true,
  });
};


export const getUserProfileApi = (token) => {
  return userApis.get("/profile",{token}, {

    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true,
  });
};


export const logoutApi = (token) => {
  return userApis.post("/logout", { token }, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true,
  });
};

export default userApis;