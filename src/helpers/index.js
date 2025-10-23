import axios from "axios";
import { isEmpty } from "lodash";
// import accessToken from "./jwt-token-access/accessToken";

// const token = accessToken;
const userName = localStorage.getItem("loginToken");
const authToken = localStorage.getItem("authToken");

const userNameDetails = !isEmpty(userName) ? JSON.parse(userName) : "";

const userInfoDetails = !isEmpty(userNameDetails) ? userNameDetails.token : "";

//apply base url for axios

const api = axios.create({
  // baseURL: "https://erpdesignvenuapi.mequalsvps.in/api",
  // baseURL: "https://2d095a39f27e.ngrok-free.app",
  baseURL: "https://mbookapi.mequalsvps.in/api",
  // baseURL: "https://api.getmbook.com/api",
});

api.defaults.headers.common["Authorization"] = `Bearer ${
  userInfoDetails !== "" ? userInfoDetails : authToken
}`;
export function setAuthToken(authToken) {
  api.defaults.headers.common["Authorization"] = `Bearer ${authToken}`;
}

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default api;

export async function get(url, config = {}) {
  return await api.get(url, { ...config }).then((response) => response.data);
}

export async function post(url, data, config = {}) {
  return api
    .post(url, { ...data }, { ...config })
    .then((response) => response.data);
}

export async function put(url, data, config = {}) {
  return api
    .put(url, { ...data }, { ...config })
    .then((response) => response.data);
}

export async function del(url, config = {}) {
  return await api.delete(url, { ...config }).then((response) => response.data);
}
